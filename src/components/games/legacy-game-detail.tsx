"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { GameSlider } from "@/components/games/game-slider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Game } from "@/data/games";
import { useAccount } from "@/components/auth/auth-provider";
import { anonymousSession } from "@/lib/browser-api";
import { createClient } from "@/lib/supabase/client";

type ScoreRow = { name: string | null; score: number };
type Reaction = "heart" | "laugh";

const reactionKey = (slug: string) => `memegames-reaction-${slug}`;

function savedReactions(slug: string) {
  try {
    const saved = window.localStorage.getItem(reactionKey(slug))?.split(",") ?? [];
    return { heart: saved.includes("heart"), laugh: saved.includes("laugh") };
  } catch {
    return { heart: false, laugh: false };
  }
}

function rememberReaction(slug: string, reaction: Reaction, on: boolean) {
  const next = { ...savedReactions(slug), [reaction]: on };
  try {
    window.localStorage.setItem(reactionKey(slug), Object.entries(next).filter(([, value]) => value).map(([key]) => key).join(","));
  } catch {}
}

// The game's artwork, blurred, behind the title and Play button until the game starts.
function BlurredBackdrop({ game }: { game: Game }) {
  const images = [game.banner, game.thumbnail].filter(Boolean) as string[];
  if (images.length === 0) return null;
  return (
    <>
      <div
        aria-hidden="true"
        className="absolute inset-0 scale-110 bg-cover bg-center blur-2xl"
        style={{ backgroundImage: images.map((image) => `url("${encodeURI(image)}")`).join(", ") }}
      />
      <div aria-hidden="true" className="absolute inset-0 bg-black/55" />
    </>
  );
}

export function LegacyGameDetail({ game, relatedGames }: { game: Game; relatedGames: Game[] }) {
  const { url, played, hearts, laughs } = game.legacy!;
  const { user } = useAccount();
  const [scoreClient] = useState(() => createClient());
  
  const frameRef = useRef<HTMLIFrameElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  // Fills the screen with CSS when the browser cannot do real fullscreen (iPhone Safari).
  const [expanded, setExpanded] = useState(false);

  const toggleFullscreen = useCallback(async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => undefined);
      return;
    }
    if (expanded) {
      setExpanded(false);
      return;
    }
    const player = playerRef.current;
    if (player?.requestFullscreen) {
      try {
        await player.requestFullscreen();
        return;
      } catch {
        // Fall through to the CSS version.
      }
    }
    setExpanded(true);
  }, [expanded]);

  useEffect(() => {
    if (!expanded) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setExpanded(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [expanded]);
  const [frameSrc, setFrameSrc] = useState<string | null>(null);
  const [counts, setCounts] = useState({ heart: hearts, laugh: laughs });
  const [active, setActive] = useState({ heart: false, laugh: false });
  const [plays, setPlays] = useState(played);
  // What this browser already reacted to, and the totals as the database has them now.
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setActive(savedReactions(game.slug));
      setCounts({ heart: hearts, laugh: laughs });
      setPlays(played);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [game.slug, played, hearts, laughs]);
  const [scores, setScores] = useState<ScoreRow[] | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const slug = game.slug;
  const loadScores = useCallback(async () => {
    if (!scoreClient) {
      setScores([]);
      return;
    }
    const { data, error } = await scoreClient.rpc("get_arcade_top_scores", { p_slug: slug, p_limit: 10 });
    if (error) {
      console.error("Unable to load top scores:", error.message);
      setScores([]);
      return;
    }
    setScores(((data ?? []) as ScoreRow[]).filter((row) => row.name));
  }, [scoreClient, slug]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadScores();
  }, [loadScores]);

  // Games report scores with postMessage. Accept them only from this game's own frame.
  useEffect(() => {
    if (!url || !frameSrc) return;
    const origin = new URL(url).origin;

    async function handleMessage(event: MessageEvent) {
      if (event.origin !== origin || event.source !== frameRef.current?.contentWindow) return;
      if (event.data?.type !== "SEND_SCORE") return;

      const score = Number(event.data.score);
      if (!Number.isFinite(score) || score < 0) return;

      if (!user || !scoreClient) {
        setNotice("This score was not saved. Score saving is coming soon.");
        return;
      }

      const { data, error } = await scoreClient.rpc("submit_arcade_score", { p_slug: slug, p_score: Math.floor(score) });
      const status = (data as { status?: string } | null)?.status;
      if (error || status !== "saved") {
        if (error) console.error("Unable to save score:", error.message);
        setNotice(status === "rate_limited" ? "Slow down a moment, then try again." : "Your score could not be saved.");
        return;
      }
      setNotice("Score saved.");
      void loadScores();
    }

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [url, frameSrc, loadScores, user, scoreClient, slug]);

  async function play() {
    if (!url) return;
    const source = new URL(url);
    source.searchParams.set("random", String(Date.now()));
    setFrameSrc(source.toString());
    await countPlay();
  }

  async function countPlay() {
    if (!scoreClient) return;
    const { data, error } = await scoreClient.rpc("count_play", { p_slug: slug });
    if (error) console.error("Unable to count the play:", error.message);
    else if (typeof data === "number") setPlays(data);
  }

  async function react(reaction: Reaction) {
    if (!scoreClient) return;
    const on = !active[reaction];
    const before = counts[reaction];
    const show = (pressed: boolean, total: number) => {
      setActive((current) => ({ ...current, [reaction]: pressed }));
      setCounts((current) => ({ ...current, [reaction]: total }));
    };
    show(on, Math.max(before + (on ? 1 : -1), 0));

    const { data, error } = await scoreClient.rpc("react_to_game", {
      p_slug: slug, p_reaction: reaction, p_on: on, p_session_id: anonymousSession(),
    });
    if (error || typeof data !== "number") {
      console.error("Unable to save the reaction:", error?.message);
      show(!on, before);
      return;
    }
    show(on, data);
    rememberReaction(slug, reaction, on);
  }


  return (
    <article className="min-w-0 space-y-10">
      <header>
        <div className="flex flex-wrap items-center gap-2">
          {game.badge ? <Badge variant={game.accent}>{game.badge}</Badge> : null}
          <span className="type-label text-foreground-muted">{game.category}</span>
        </div>
        <h1 className="mt-3 type-page-heading text-foreground">{game.title}</h1>
        {scoreClient ? <p className="mt-2 text-sm font-semibold text-foreground-muted">{plays.toLocaleString("en-US")} plays</p> : null}
      </header>

      <section aria-label={`${game.title} game player`} className="space-y-3">
        <div
          ref={playerRef}
          className={expanded ? "fixed inset-0 z-[70] h-dvh overflow-hidden bg-black" : "relative h-[75vh] min-h-96 overflow-hidden rounded-[var(--radius-feature)] border border-primary/35 bg-black"}
        >
          {frameSrc ? (
            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              className="absolute right-3 top-3 z-10 inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-control)] border border-white/25 bg-black/60 px-3 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {expanded ? "Exit full screen" : "Full screen"}
            </button>
          ) : null}
          {url?.startsWith("http://") ? (
            // An https page cannot frame an http game, so open it on its own.
            <div className="relative flex h-full flex-col items-center justify-center px-5 text-center text-white">
              <BlurredBackdrop game={game} />
              <p className="relative text-2xl font-semibold drop-shadow-lg sm:text-4xl">{game.title}</p>
              <a href={url} target="_blank" rel="noreferrer" onClick={() => void countPlay()} className="relative mt-6 inline-flex h-12 min-w-40 items-center justify-center rounded-[var(--radius-button)] bg-primary px-6 font-semibold text-white">Play in a new tab</a>
            </div>
          ) : frameSrc ? (
            <iframe
              ref={frameRef}
              src={frameSrc}
              title={game.title}
              className="size-full border-0"
              allow="microphone; camera; autoplay; fullscreen"
            />
          ) : (
            <div className="relative flex h-full flex-col items-center justify-center px-5 text-center text-white">
              <BlurredBackdrop game={game} />
              <p className="relative text-2xl font-semibold drop-shadow-lg sm:text-4xl">{game.title}</p>
              {url ? (
                <Button size="lg" className="relative mt-6 min-w-40" onClick={() => void play()}>Play Game</Button>
              ) : (
                <p className="relative mt-3 text-white/70">Coming soon.</p>
              )}
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant={active.heart ? "secondary" : "outline"} size="sm" aria-pressed={active.heart} onClick={() => void react("heart")}>❤️ {counts.heart}</Button>
          <Button variant={active.laugh ? "secondary" : "outline"} size="sm" aria-pressed={active.laugh} onClick={() => void react("laugh")}>😂 {counts.laugh}</Button>
          {notice ? <p className="text-sm font-semibold text-foreground-muted" role="status">{notice}</p> : null}        </div>
      </section>

      {game.description ? (
        <section className="premium-panel rounded-[var(--radius-panel)] p-5 sm:p-6">
          <h2 className="type-section-heading text-foreground">About This Game</h2>
          <p className="mt-4 max-w-3xl leading-7 text-foreground-muted">{game.description}</p>
        </section>
      ) : null}

      <section className="premium-panel rounded-[var(--radius-panel)] p-5 sm:p-6" aria-labelledby="top-scores-title">
        <h2 id="top-scores-title" className="type-section-heading text-foreground">Top Scores</h2>
        {scores === null ? (
          <p className="mt-4 text-foreground-muted">Loading...</p>
        ) : scores.length === 0 ? (
          <p className="mt-4 text-foreground-muted">No scores yet.</p>
        ) : (
          <ol className="mt-4 divide-y divide-border">
            {scores.map((row, index) => (
              <li key={row.name} className="flex items-center justify-between gap-4 py-3">
                <span className="truncate font-semibold text-foreground">#{index + 1} {row.name}</span>
                <span className="font-semibold tabular-nums text-foreground">{row.score.toLocaleString("en-US")}</span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <GameSlider title="You Might Also Like" description="More games from MemeGames." games={relatedGames} />
    </article>
  );
}
