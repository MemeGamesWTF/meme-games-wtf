"use client";

import { apiFetch } from "@/lib/browser-api";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { AccountButton } from "@/components/auth/account-button";
import { useAccount } from "@/components/auth/auth-provider";
import { AppIcon, type AppIconName } from "@/components/ui/app-icon";
import { Button } from "@/components/ui/button";
import type { Game, GameEngagement } from "@/data/games";
import { formatRelativeTime, parseGameSocialSnapshot, type EngagementMetrics, type GameSocialSnapshot } from "@/lib/game-social";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export type CommunityComment = {
  id: string;
  username: string;
  time: string;
  text: string;
  avatarUrl?: string | null;
  canDelete?: boolean;
  isLocal?: boolean;
};

type LocalActivity = Record<string, { plays?: number }>;
type CommentResult = { success: true } | { success: false; message: string };

const LIKED_GAMES_KEY = "memegames:liked-games:v1";
const FAVOURITES_KEY = "memegames:favourites";
const RECENTLY_PLAYED_KEY = "memegames:recently-played";
const LOCAL_ACTIVITY_KEY = "memegames:game-activity:v2";
const LOCAL_COMMENTS_PREFIX = "memegames:comments:v2:";
const VIEW_SESSION_PREFIX = "memegames:view-recorded:v1:";

const MEMEGAMES_X_HANDLE: string | null = null;

const sampleComments: CommunityComment[] = [
];

function readJson<T>(key: string, fallback: T): T {
  try {
    const value = window.localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // The game remains usable when browser storage is blocked.
  }
}

function getFallbackEngagement(): EngagementMetrics {
  // Nothing is counted without a backend, so nothing is claimed.
  return { views: 0, plays: 0, likes: 0, comments: 0 };
}

function copyText(value: string) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(value);
  const textArea = document.createElement("textarea");
  textArea.value = value;
  textArea.style.position = "fixed";
  textArea.style.opacity = "0";
  document.body.appendChild(textArea);
  textArea.select();
  document.execCommand("copy");
  textArea.remove();
  return Promise.resolve();
}

function getGameUrl(game: Game) {
  return `${window.location.origin}/games/${game.slug}`;
}

function buildShareText(game: Game, score?: number) {
  const platform = MEMEGAMES_X_HANDLE ? `@${MEMEGAMES_X_HANDLE.replace(/^@/, "")}` : "MemeGames";
  return score
    ? `I scored ${score.toLocaleString("en-US")} in ${game.title} on ${platform}\n\nThink you can beat me?`
    : `I just played ${game.title} on ${platform}\n\nThink you can beat my score?`;
}

function localRecentSlugs(gameSlug?: string) {
  const stored = readJson<string[]>(RECENTLY_PLAYED_KEY, []);
  return gameSlug ? stored.filter((slug) => slug !== gameSlug) : stored;
}

function mapSnapshotComments(snapshot: GameSocialSnapshot): CommunityComment[] {
  return snapshot.commentsList.map((comment) => ({
    id: comment.id,
    username: comment.displayName || (comment.username ? `@${comment.username}` : "MemeGames Player"),
    time: formatRelativeTime(comment.createdAt),
    text: comment.body,
    avatarUrl: comment.avatarUrl,
    canDelete: comment.canDelete,
  }));
}

export function formatCompactNumber(value: number) {
  if (value >= 1_000_000) {
    const millions = value / 1_000_000;
    return `${millions.toFixed(millions >= 10 ? 0 : 1).replace(/\.0$/, "")}M`;
  }
  if (value >= 1_000) {
    const thousands = value / 1_000;
    return `${thousands.toFixed(1).replace(/\.0$/, "")}K`;
  }
  return value.toLocaleString("en-US");
}

export function useGameSocial(game: Game) {
  const configured = isSupabaseConfigured();
  const { user } = useAccount();
  const base = useMemo(() => game.engagement ?? getFallbackEngagement(), [game]);
  const [metrics, setMetrics] = useState<EngagementMetrics | null>(configured ? null : base);
  const [comments, setComments] = useState<CommunityComment[]>(configured ? [] : sampleComments);
  const [isLiked, setIsLiked] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);
  const [loading, setLoading] = useState(configured);
  const [error, setError] = useState("");
  const [shareFeedback, setShareFeedback] = useState("");
  const [requiresSignIn, setRequiresSignIn] = useState(false);
  const feedbackTimerRef = useRef<number | null>(null);
  const viewRecordedRef = useRef(false);

  const showFeedback = useCallback((message: string) => {
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    setShareFeedback(message);
    feedbackTimerRef.current = window.setTimeout(() => {
      setShareFeedback("");
      feedbackTimerRef.current = null;
    }, 2600);
  }, []);

  const applySnapshot = useCallback((snapshot: GameSocialSnapshot) => {
    setMetrics(snapshot.stats);
    setComments(mapSnapshotComments(snapshot));
    setIsLiked(snapshot.isLiked);
    setIsFavorite(user ? snapshot.isFavorite : readJson<string[]>(FAVOURITES_KEY, []).includes(game.slug));
    setRecentSlugs(user ? snapshot.recentSlugs.filter((slug) => slug !== game.slug) : localRecentSlugs(game.slug));
    setRequiresSignIn(false);
    setError("");
  }, [game.slug, user]);

  const loadSocial = useCallback(async () => {
    if (!configured) return null;
    setLoading(true);
    try {
      const response = await apiFetch(`/api/games/${encodeURIComponent(game.slug)}/social`, { cache: "no-store" });
      const payload: unknown = await response.json();
      const snapshot = response.ok ? parseGameSocialSnapshot(payload) : null;
      if (!snapshot) throw new Error("Unable to load activity");
      applySnapshot(snapshot);
      return snapshot;
    } catch {
      setError("UNABLE TO LOAD COMMUNITY ACTIVITY.");
      return null;
    } finally {
      setLoading(false);
    }
  }, [applySnapshot, configured, game.slug]);

  useEffect(() => {
    if (!configured) {
      const timer = window.setTimeout(() => {
        const likedGames = readJson<string[]>(LIKED_GAMES_KEY, []);
        const favorites = readJson<string[]>(FAVOURITES_KEY, []);
        const activity = readJson<LocalActivity>(LOCAL_ACTIVITY_KEY, {});
        const localComments = readJson<CommunityComment[]>(`${LOCAL_COMMENTS_PREFIX}${game.slug}`, []);
        const localPlays = activity[game.slug]?.plays ?? 0;
        setIsLiked(likedGames.includes(game.slug));
        setIsFavorite(favorites.includes(game.slug));
        setRecentSlugs(localRecentSlugs(game.slug));
        setComments([...(Array.isArray(localComments) ? localComments : []), ...sampleComments]);
        setMetrics({
          views: base.views,
          plays: base.plays + localPlays,
          likes: base.likes + (likedGames.includes(game.slug) ? 1 : 0),
          comments: base.comments + (Array.isArray(localComments) ? localComments.length : 0),
        });
        setLoading(false);
      }, 0);
      return () => window.clearTimeout(timer);
    }

    let cancelled = false;
    async function initializeBackend() {
      const viewKey = `${VIEW_SESSION_PREFIX}${game.slug}`;
      let alreadyRecorded = viewRecordedRef.current;
      try {
        alreadyRecorded = alreadyRecorded || window.sessionStorage.getItem(viewKey) === "1";
      } catch {
        // The ref still prevents duplicate React effects.
      }

      if (!alreadyRecorded) {
        viewRecordedRef.current = true;
        try {
          const response = await apiFetch(`/api/games/${encodeURIComponent(game.slug)}/events`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ event: "view", eventId: crypto.randomUUID() }),
          });
          if (response.ok) {
            try {
              window.sessionStorage.setItem(viewKey, "1");
            } catch {
              // Database-level deduplication remains active.
            }
          } else {
            viewRecordedRef.current = false;
          }
        } catch {
          viewRecordedRef.current = false;
        }
      }

      if (!cancelled) await loadSocial();
    }

    void initializeBackend();
    return () => {
      cancelled = true;
    };
  }, [base, configured, game.slug, loadSocial, user?.id]);

  useEffect(() => () => {
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
  }, []);

  async function postSocialAction(payload: Record<string, unknown>) {
    const response = await apiFetch(`/api/games/${encodeURIComponent(game.slug)}/social`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body: unknown = await response.json();
    const snapshot = response.ok ? parseGameSocialSnapshot(body) : null;
    if (!snapshot) throw new Error(response.status === 429 ? "RATE_LIMITED" : "SAVE_FAILED");
    applySnapshot(snapshot);
  }

  async function toggleLike() {
    setRequiresSignIn(false);
    if (!configured) {
      const likedGames = readJson<string[]>(LIKED_GAMES_KEY, []);
      const nextLiked = !isLiked;
      writeJson(LIKED_GAMES_KEY, nextLiked ? [game.slug, ...likedGames.filter((slug) => slug !== game.slug)] : likedGames.filter((slug) => slug !== game.slug));
      setIsLiked(nextLiked);
      setMetrics((current) => current ? { ...current, likes: Math.max(0, current.likes + (nextLiked ? 1 : -1)) } : current);
      return;
    }
    if (!user) {
      setRequiresSignIn(true);
      showFeedback("SIGN IN TO LIKE THIS GAME.");
      return;
    }

    const previousLiked = isLiked;
    const nextLiked = !previousLiked;
    setIsLiked(nextLiked);
    setMetrics((current) => current ? { ...current, likes: Math.max(0, current.likes + (nextLiked ? 1 : -1)) } : current);
    try {
      await postSocialAction({ action: "like", enabled: nextLiked });
    } catch {
      setIsLiked(previousLiked);
      setMetrics((current) => current ? { ...current, likes: Math.max(0, current.likes + (nextLiked ? -1 : 1)) } : current);
      setError("UNABLE TO SAVE YOUR LIKE.");
    }
  }

  async function toggleFavorite() {
    const favorites = readJson<string[]>(FAVOURITES_KEY, []);
    const nextFavorite = !isFavorite;
    if (!configured || !user) {
      writeJson(FAVOURITES_KEY, nextFavorite ? [game.slug, ...favorites.filter((slug) => slug !== game.slug)] : favorites.filter((slug) => slug !== game.slug));
      setIsFavorite(nextFavorite);
      if (configured && !user) showFeedback("FAVORITE SAVED ON THIS DEVICE.");
      return;
    }

    setIsFavorite(nextFavorite);
    try {
      await postSocialAction({ action: "favorite", enabled: nextFavorite });
    } catch {
      setIsFavorite(!nextFavorite);
      setError("UNABLE TO SAVE YOUR FAVORITE.");
    }
  }

  async function recordPlay() {
    const recent = readJson<string[]>(RECENTLY_PLAYED_KEY, []);
    const nextRecent = [game.slug, ...recent.filter((slug) => slug !== game.slug)].slice(0, 8);
    if (!configured) {
      const activity = readJson<LocalActivity>(LOCAL_ACTIVITY_KEY, {});
      const nextCount = (activity[game.slug]?.plays ?? 0) + 1;
      writeJson(LOCAL_ACTIVITY_KEY, { ...activity, [game.slug]: { plays: nextCount } });
      writeJson(RECENTLY_PLAYED_KEY, nextRecent);
      setRecentSlugs(nextRecent.filter((slug) => slug !== game.slug));
      setMetrics((current) => current ? { ...current, plays: current.plays + 1 } : current);
      return;
    }

    if (!user) {
      writeJson(RECENTLY_PLAYED_KEY, nextRecent);
      setRecentSlugs(nextRecent.filter((slug) => slug !== game.slug));
    }
    setMetrics((current) => current ? { ...current, plays: current.plays + 1 } : current);
    try {
      const response = await apiFetch(`/api/games/${encodeURIComponent(game.slug)}/events`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event: "play", eventId: crypto.randomUUID() }),
      });
      if (!response.ok) throw new Error("Unable to record play");
      await loadSocial();
    } catch {
      setMetrics((current) => current ? { ...current, plays: Math.max(0, current.plays - 1) } : current);
      setError("YOUR GAME STARTED, BUT ACTIVITY COULD NOT BE SAVED.");
    }
  }

  async function postComment(text: string): Promise<CommentResult> {
    const trimmedText = text.trim();
    if (!trimmedText || trimmedText.length > 500) return { success: false, message: "COMMENT MUST BE 1–500 CHARACTERS." };
    if (configured && !user) {
      setRequiresSignIn(true);
      return { success: false, message: "SIGN IN TO JOIN THE CONVERSATION." };
    }
    if (!configured) {
      const localComments = readJson<CommunityComment[]>(`${LOCAL_COMMENTS_PREFIX}${game.slug}`, []);
      const newComment: CommunityComment = { id: `local-${Date.now()}`, username: "@LocalPlayer", time: "Just now", text: trimmedText, canDelete: true, isLocal: true };
      const nextComments = [newComment, ...localComments];
      writeJson(`${LOCAL_COMMENTS_PREFIX}${game.slug}`, nextComments);
      setComments([...nextComments, ...sampleComments]);
      setMetrics((current) => current ? { ...current, comments: current.comments + 1 } : current);
      return { success: true };
    }
    try {
      await postSocialAction({ action: "comment", body: trimmedText });
      return { success: true };
    } catch (postError) {
      setError("UNABLE TO POST YOUR COMMENT.");
      return {
        success: false,
        message: postError instanceof Error && postError.message === "RATE_LIMITED"
          ? "PLEASE WAIT BEFORE POSTING AGAIN."
          : "COMMENT COULD NOT BE POSTED. TRY AGAIN.",
      };
    }
  }

  async function deleteComment(commentId: string) {
    const previousComments = comments;
    const removed = comments.find((comment) => comment.id === commentId);
    if (!removed?.canDelete) return;
    setComments((current) => current.filter((comment) => comment.id !== commentId));
    setMetrics((current) => current ? { ...current, comments: Math.max(0, current.comments - 1) } : current);
    if (!configured) {
      const remaining = readJson<CommunityComment[]>(`${LOCAL_COMMENTS_PREFIX}${game.slug}`, []).filter((comment) => comment.id !== commentId);
      writeJson(`${LOCAL_COMMENTS_PREFIX}${game.slug}`, remaining);
      return;
    }
    try {
      await postSocialAction({ action: "delete-comment", commentId });
    } catch {
      setComments(previousComments);
      setMetrics((current) => current ? { ...current, comments: current.comments + 1 } : current);
      setError("UNABLE TO DELETE YOUR COMMENT.");
    }
  }

  async function copyLink() {
    try {
      await copyText(getGameUrl(game));
      showFeedback("Link copied");
    } catch {
      showFeedback("COPY FAILED");
    }
  }

  async function shareGame() {
    const url = getGameUrl(game);
    const text = buildShareText(game, (game.engagement as GameEngagement | undefined)?.featuredScore);
    try {
      if (navigator.share) {
        await navigator.share({ title: `${game.title} on MemeGames.wtf`, text, url });
        showFeedback("Shared");
      } else {
        await copyText(url);
        showFeedback("Link copied");
      }
    } catch (shareError) {
      if (shareError instanceof DOMException && shareError.name === "AbortError") return;
      await copyLink();
    }
  }

  async function shareScore(score: number) {
    const url = getGameUrl(game);
    const text = `${buildShareText(game, score)}\n\n${url}\n\n#MemeGames #PlayTheInternet`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${score.toLocaleString("en-US")} in ${game.title}`, text });
        showFeedback("Score shared");
      } else {
        await copyText(text);
        showFeedback("Score copied");
      }
    } catch (shareError) {
      if (shareError instanceof DOMException && shareError.name === "AbortError") return;
      try {
        await copyText(text);
        showFeedback("Score copied");
      } catch {
        showFeedback("SHARE FAILED");
      }
    }
  }

  function shareOnX() {
    const url = getGameUrl(game);
    const text = `${buildShareText(game, game.engagement?.featuredScore)}\n\n${url}\n\n#MemeGames #PlayTheInternet`;
    window.open(`https://x.com/intent/post?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  }

  return {
    backendMode: configured,
    comments,
    copyLink,
    deleteComment,
    error,
    isFavorite,
    isLiked,
    loading,
    metrics,
    postComment,
    recentSlugs,
    recordPlay,
    requiresSignIn,
    retry: loadSocial,
    shareFeedback,
    shareGame,
    shareScore,
    shareOnX,
    signedIn: Boolean(user),
    toggleFavorite,
    toggleLike,
  };
}

export function EngagementStats({ metrics, loading = false }: { metrics: EngagementMetrics | null; loading?: boolean }) {
  const items = [
    { icon: "eye" as AppIconName, label: "Views", value: metrics?.views },
    { icon: "gamepad" as AppIconName, label: "Plays", value: metrics?.plays },
    { icon: "heart" as AppIconName, label: "Likes", value: metrics?.likes },
    { icon: "message" as AppIconName, label: "Comments", value: metrics?.comments },
  ];
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-control)] border border-border bg-border sm:grid-cols-4" aria-label="Game engagement statistics" aria-busy={loading}>
      {items.map((item) => (
        <div key={item.label} className="bg-surface px-3 py-3 sm:px-4">
          <dt className="flex items-center gap-1.5 text-[0.65rem] font-semibold text-foreground-muted"><AppIcon name={item.icon} size={13} />{item.label}</dt>
          <dd className="mt-1 min-h-6 text-base font-semibold text-foreground" aria-label={typeof item.value === "number" ? `${item.value.toLocaleString("en-US")} ${item.label.toLowerCase()}` : loading ? `${item.label} loading` : `${item.label} unavailable`}>
            {typeof item.value === "number" ? formatCompactNumber(item.value) : loading ? <span className="inline-block h-4 w-12 rounded bg-surface-hover motion-reduce:animate-none" aria-hidden="true" /> : "—"}
          </dd>
        </div>
      ))}
    </dl>
  );
}

type GameSocialActionsProps = {
  game: Game;
  isLiked: boolean;
  feedback: string;
  requiresSignIn: boolean;
  onLike: () => void;
  onComment: () => void;
  onShare: () => void;
  onCopy: () => void;
  onShareX: () => void;
};

export function GameSocialActions({ game, isLiked, feedback, requiresSignIn, onLike, onComment, onShare, onCopy, onShareX }: GameSocialActionsProps) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center" aria-label="Game social actions">
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        <Button variant={isLiked ? "secondary" : "outline"} size="sm" onClick={onLike} aria-pressed={isLiked} aria-label={`${isLiked ? "Unlike" : "Like"} ${game.title}`} className={isLiked ? "border-accent-pink/45 text-accent-pink" : ""}><AppIcon name="heart" size={16} className={`mr-1.5 transition-[fill,transform] duration-[var(--motion-fast)] motion-reduce:transition-none ${isLiked ? "scale-110 fill-current" : ""}`} />{isLiked ? "Liked" : "Like"}</Button>
        <Button variant="outline" size="sm" onClick={onComment} aria-label={`Comment on ${game.title}`}><AppIcon name="message" size={16} className="mr-1.5" />Comment</Button>
        <Button variant="ghost" size="sm" onClick={onShare} aria-label={`Share ${game.title}`}><AppIcon name="share" size={16} className="mr-1.5" />Share</Button>
        <Button variant="ghost" size="sm" onClick={onCopy} aria-label={`Copy link to ${game.title}`}><AppIcon name="copy" size={16} className="mr-1.5" />Copy Link</Button>
        <Button variant="ghost" size="sm" onClick={onShareX} aria-label={`Share ${game.title} on X`} className="col-span-2 sm:col-auto"><AppIcon name="x" size={15} className="mr-1.5" />Share on X</Button>
      </div>
      <span className="text-xs font-semibold text-accent-cyan" aria-live="polite">{feedback}</span>
      {requiresSignIn ? <AccountButton buttonVariant="primary" buttonClassName="max-w-none" /> : null}
    </div>
  );
}

type GameCommentsProps = {
  game: Game;
  comments: CommunityComment[];
  backendMode: boolean;
  signedIn: boolean;
  loading: boolean;
  error: string;
  onPost: (text: string) => Promise<CommentResult>;
  onDelete: (commentId: string) => Promise<void>;
  onRetry: () => Promise<unknown>;
};

export function GameComments({ game, comments, backendMode, signedIn, loading, error, onPost, onDelete, onRetry }: GameCommentsProps) {
  const [draft, setDraft] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const messageTimerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (messageTimerRef.current) window.clearTimeout(messageTimerRef.current);
  }, []);

  async function submitComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    const result = await onPost(draft);
    setSubmitting(false);
    if (!result.success) {
      setFormMessage(result.message);
      return;
    }
    setDraft("");
    setFormMessage("Comment posted");
    if (messageTimerRef.current) window.clearTimeout(messageTimerRef.current);
    messageTimerRef.current = window.setTimeout(() => {
      setFormMessage("");
      messageTimerRef.current = null;
    }, 2200);
  }

  return (
    <section id="community-comments" className="scroll-mt-24 premium-panel rounded-[var(--radius-panel)] p-5 sm:p-6" aria-labelledby="community-comments-title">
      <div>
        <p className="type-label text-accent-purple">Join the conversation</p>
        <h2 id="community-comments-title" className="mt-2 flex items-center gap-2.5 type-section-heading text-foreground"><span className="icon-tile size-9 rounded-[var(--radius-control)] text-accent-cyan"><AppIcon name="message" size={19} /></span>Community Comments</h2>
        <p className="mt-2 text-sm text-foreground-muted">{backendMode ? `Player conversation for ${game.title}.` : `LOCAL DEMO MODE · Preview comments for ${game.title}.`}</p>
      </div>

      {backendMode && !signedIn ? (
        <div className="premium-panel-soft mt-6 rounded-[var(--radius-card)] p-4 sm:flex sm:items-center sm:justify-between sm:gap-4">
          <p className="text-sm font-semibold text-foreground">SIGN IN TO JOIN THE CONVERSATION.</p>
          <div className="mt-3 sm:mt-0"><AccountButton buttonVariant="primary" buttonClassName="max-w-none" /></div>
        </div>
      ) : (
        <form className="mt-6" onSubmit={submitComment}>
          <label htmlFor={`comment-${game.slug}`} className="text-sm font-semibold text-foreground">Your comment</label>
          <textarea id={`comment-${game.slug}`} value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Drop a comment..." maxLength={500} rows={3} className="interactive-field mt-2 w-full resize-y rounded-[var(--radius-control)] border border-border bg-surface-elevated px-4 py-3 text-sm text-foreground outline-none placeholder:text-foreground-subtle" />
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs font-semibold text-foreground-muted" aria-live="polite">{formMessage || `${draft.length}/500 characters`}</span>
            <Button type="submit" size="sm" disabled={submitting}>{submitting ? "Posting..." : "Post Comment"}</Button>
          </div>
        </form>
      )}

      {error ? (
        <div className="mt-6 rounded-[var(--radius-card)] border border-accent-pink/30 bg-accent-pink/5 p-4 sm:flex sm:items-center sm:justify-between sm:gap-4" role="status">
          <p className="text-sm font-semibold text-accent-pink">{error}</p>
          <Button variant="outline" size="sm" className="mt-3 sm:mt-0" onClick={() => void onRetry()}>Try Again</Button>
        </div>
      ) : null}

      <div className="mt-7 space-y-3" aria-label={`${comments.length} visible comments`} aria-busy={loading}>
        {loading && comments.length === 0 ? [0, 1].map((item) => <div key={item} className="h-28 rounded-[var(--radius-card)] border border-border bg-surface-elevated motion-reduce:animate-none" aria-hidden="true" />) : null}
        {!loading && !error && comments.length === 0 ? (
          <div className="rounded-[var(--radius-card)] border border-dashed border-border p-6 text-center"><p className="font-semibold text-foreground">NO COMMENTS YET</p><p className="mt-1 text-sm text-foreground-muted">Be the first player to join in.</p></div>
        ) : null}
        {comments.map((comment) => {
          const initials = comment.username.replace("@", "").slice(0, 2).toUpperCase();
          return (
            <article key={comment.id} className="rounded-[var(--radius-card)] border border-border bg-surface-elevated p-4">
              <div className="flex gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-primary/12 bg-cover bg-center text-sm font-semibold text-accent-purple" style={comment.avatarUrl ? { backgroundImage: `url(${JSON.stringify(comment.avatarUrl)})` } : undefined} aria-hidden="true">{comment.avatarUrl ? null : initials}</div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1"><p className="font-semibold text-foreground">{comment.username}</p><span className="text-xs text-foreground-muted">{comment.time}</span>{comment.isLocal ? <span className="rounded-full bg-primary/12 px-2 py-0.5 text-[0.65rem] font-semibold text-accent-purple">Local</span> : null}</div>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-foreground-muted">{comment.text}</p>
                  {comment.canDelete ? <Button variant="ghost" size="sm" className="mt-2 h-8 px-2 text-xs text-accent-pink" onClick={() => void onDelete(comment.id)}>Delete</Button> : null}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
