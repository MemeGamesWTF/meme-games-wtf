"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GameSlider } from "@/components/games/game-slider";
import { TrendCard, type Trend } from "@/components/live/trend-card";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { games, type GameAccent } from "@/data/games";
import { SymbolIcon } from "@/components/ui/symbol-icon";

type CommunityVoteOption = {
  id: string;
  title: string;
  category: string;
  votes: number;
  accent: GameAccent;
};

type LiveActivity = {
  id: string;
  message: string;
  time: string;
  label: string;
  accent: GameAccent;
};

const TREND_VOTES_KEY = "memegames:live-trend-votes";
const COMMUNITY_VOTES_KEY = "memegames:live-community-votes";

const trends: Trend[] = [
  {
    id: "monday-survival",
    title: "Monday Survival",
    context: "The weekly struggle has become a full internet endurance challenge.",
    source: "Work Culture",
    velocity: "+248%",
    votes: 12418,
    status: "COMMUNITY VOTE",
    accent: "purple",
  },
  {
    id: "ai-office-chaos",
    title: "AI Office Chaos",
    context: "Everyone has a different idea of what the office robot should actually do.",
    source: "AI Culture",
    velocity: "+620%",
    votes: 9842,
    status: "IN PRODUCTION",
    accent: "cyan",
  },
  {
    id: "final-boss-energy",
    title: "Final Boss Energy",
    context: "Ordinary moments are getting dramatic end-of-level treatment.",
    source: "Internet Humor",
    velocity: "+91%",
    votes: 7351,
    status: "WATCHING",
    accent: "pink",
  },
  {
    id: "airport-sprint",
    title: "Airport Sprint",
    context: "Gate changes, rolling bags and one last impossible boarding call.",
    source: "Travel Chaos",
    velocity: "+184%",
    votes: 15306,
    status: "GAME LIVE",
    accent: "lime",
    relatedGame: { title: "Signal Sprint", slug: "signal-sprint" },
  },
  {
    id: "goal-celebration",
    title: "Goal Celebration",
    context: "The celebration is becoming more competitive than the actual match.",
    source: "Sports Culture",
    velocity: "+133%",
    votes: 6829,
    status: "RISING",
    accent: "lime",
  },
  {
    id: "infinite-scroll-challenge",
    title: "Infinite Scroll Challenge",
    context: "Escape the feed before the feed learns exactly what keeps you there.",
    source: "Digital Life",
    velocity: "+347%",
    votes: 18904,
    status: "GAME LIVE",
    accent: "cyan",
    relatedGame: { title: "Infinite Scroll", slug: "infinite-scroll" },
  },
  {
    id: "npc-mode-activated",
    title: "NPC Mode Activated",
    context: "Repeating the same tiny routine until somebody breaks the loop.",
    source: "Community Trend",
    velocity: "+206%",
    votes: 11265,
    status: "RISING",
    accent: "purple",
  },
  {
    id: "zero-sleep-club",
    title: "Zero Sleep Club",
    context: "Late-night reflexes meet the world’s least sensible morning routine.",
    source: "Night Internet",
    velocity: "+118%",
    votes: 5947,
    status: "GAME LIVE",
    accent: "pink",
    relatedGame: { title: "Reaction Time", slug: "reaction-time" },
  },
];

const communityOptions: CommunityVoteOption[] = [
  { id: "office-escape", title: "Office Escape", category: "Puzzle Runner", votes: 8420, accent: "purple" },
  { id: "late-night-brain", title: "Late Night Brain", category: "Reaction", votes: 7160, accent: "pink" },
  { id: "ai-teacher", title: "AI Teacher", category: "Chaos Quiz", votes: 6380, accent: "cyan" },
  { id: "airport-dash", title: "Airport Dash", category: "Speed Run", votes: 5290, accent: "lime" },
];

const liveActivities: LiveActivity[] = [
  { id: "players", message: "4,218 players joined Brainrot Rush", time: "Now", label: "Players", accent: "purple" },
  { id: "rank", message: "Chaos Racer moved to #2", time: "2m", label: "Trending", accent: "lime" },
  { id: "votes", message: "12K votes on Monday Survival", time: "4m", label: "Community", accent: "pink" },
  { id: "drop", message: "New game dropped 8 minutes ago", time: "8m", label: "New drop", accent: "cyan" },
  { id: "record", message: "Pixel Meltdown set a new record", time: "11m", label: "Record", accent: "lime" },
  { id: "build", message: "AI Office Chaos entered production", time: "16m", label: "Building", accent: "purple" },
  { id: "challenge", message: "2,904 players entered a live challenge", time: "21m", label: "Challenge", accent: "pink" },
  { id: "signal", message: "Signal Sprint is climbing fast", time: "28m", label: "Rising", accent: "cyan" },
];

const accentStyles: Record<GameAccent, { text: string; dot: string; bar: string; surface: string }> = {
  purple: { text: "text-accent-purple", dot: "bg-accent-purple", bar: "bg-accent-purple", surface: "border-accent-purple/25 bg-accent-purple/10" },
  cyan: { text: "text-accent-cyan", dot: "bg-accent-cyan", bar: "bg-accent-cyan", surface: "border-accent-cyan/25 bg-accent-cyan/10" },
  lime: { text: "text-accent-lime", dot: "bg-accent-lime", bar: "bg-accent-lime", surface: "border-accent-lime/25 bg-accent-lime/10" },
  pink: { text: "text-accent-pink", dot: "bg-accent-pink", bar: "bg-accent-pink", surface: "border-accent-pink/25 bg-accent-pink/10" },
};

const flowSteps = [
  { number: "01", title: "Trend detected", symbol: "◉", accent: "purple" as const },
  { number: "02", title: "Community votes", symbol: "✓", accent: "cyan" as const },
  { number: "03", title: "Game built", symbol: "◆", accent: "pink" as const },
  { number: "04", title: "Internet plays", symbol: "▶", accent: "lime" as const },
];

const justDroppedGames = games
  .filter((game) => game.isNew)
  .slice(0, 6)
  .map((game, index) => ({ ...game, badge: index % 2 === 0 ? "New" as const : "Live" as const }));

function readStoredIds(key: string) {
  try {
    const value = JSON.parse(window.localStorage.getItem(key) ?? "[]");
    return Array.isArray(value)
      ? value.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

function writeStoredIds(key: string, ids: string[]) {
  try {
    window.localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    // Voting should still work when browser storage is unavailable.
  }
}

export function LivePage() {
  const [trendVotes, setTrendVotes] = useState<string[]>([]);
  const [communityVotes, setCommunityVotes] = useState<string[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const modalTimerRef = useRef<number | null>(null);

  const closeModal = useCallback(() => {
    setIsModalVisible(false);

    if (modalTimerRef.current) {
      window.clearTimeout(modalTimerRef.current);
    }

    modalTimerRef.current = window.setTimeout(() => {
      setIsModalOpen(false);
      modalTimerRef.current = null;
      window.requestAnimationFrame(() => openButtonRef.current?.focus());
    }, 200);
  }, []);

  useEffect(() => {
    const stateTimer = window.setTimeout(() => {
      setTrendVotes(readStoredIds(TREND_VOTES_KEY));
      setCommunityVotes(readStoredIds(COMMUNITY_VOTES_KEY));
    }, 0);

    return () => window.clearTimeout(stateTimer);
  }, []);

  useEffect(() => {
    if (!isModalOpen) return;

    const previousOverflow = document.body.style.overflow;
    const focusFrame = window.requestAnimationFrame(() => closeButtonRef.current?.focus());
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeModal();
        return;
      }

      if (event.key !== "Tab" || !modalRef.current) return;

      const focusable = modalRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input, textarea, [href], [tabindex]:not([tabindex="-1"])',
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [closeModal, isModalOpen]);

  useEffect(() => {
    return () => {
      if (modalTimerRef.current) {
        window.clearTimeout(modalTimerRef.current);
      }
    };
  }, []);

  const communityVoteCounts = useMemo(
    () => communityOptions.map((option) => option.votes + (communityVotes.includes(option.id) ? 1 : 0)),
    [communityVotes],
  );
  const totalCommunityVotes = communityVoteCounts.reduce((total, count) => total + count, 0);

  function scrollToSection(id: string) {
    document.getElementById(id)?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start",
    });
  }

  function voteForTrend(trendId: string) {
    if (trendVotes.includes(trendId)) return;
    const nextVotes = [...trendVotes, trendId];
    setTrendVotes(nextVotes);
    writeStoredIds(TREND_VOTES_KEY, nextVotes);
  }

  function voteForCommunityOption(optionId: string) {
    if (communityVotes.includes(optionId)) return;
    const nextVotes = [...communityVotes, optionId];
    setCommunityVotes(nextVotes);
    writeStoredIds(COMMUNITY_VOTES_KEY, nextVotes);
  }

  function openModal() {
    if (modalTimerRef.current) {
      window.clearTimeout(modalTimerRef.current);
      modalTimerRef.current = null;
    }

    setIsSubmitted(false);
    setIsModalOpen(true);
    window.requestAnimationFrame(() => setIsModalVisible(true));
  }

  return (
    <div className="space-y-12 sm:space-y-14">
      <section className="live-hero relative overflow-hidden rounded-[var(--radius-feature)] border border-primary/35 bg-[radial-gradient(circle_at_82%_18%,rgba(43,217,254,0.22),transparent_28%),linear-gradient(135deg,rgba(88,31,174,0.92),var(--surface-elevated)_55%,rgba(13,45,72,0.94))] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_24px_52px_rgba(3,6,15,0.3)] sm:p-8 lg:p-10">
        <div className="hero-art-grid absolute inset-0 opacity-55" aria-hidden="true" />
        <div className="relative grid items-end gap-8 lg:grid-cols-[1fr_auto]">
          <div>
            <Badge variant="lime">
              <span className="mr-2 size-1.5 rounded-full bg-accent-lime" aria-hidden="true" />
              Live now
            </Badge>
            <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-[0.95] tracking-[-0.045em] text-foreground sm:text-6xl">
              The Internet<br />Is Live.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-7 text-foreground-muted">
              See what’s trending. Vote on what becomes playable next.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" onClick={() => scrollToSection("trending-now")}>See Trending</Button>
              <Button variant="outline" size="lg" onClick={() => scrollToSection("just-dropped")}>Play Live Games</Button>
            </div>
          </div>

          <div className="hidden min-w-64 grid-cols-2 gap-3 sm:grid lg:grid-cols-1">
            <div className="rounded-[var(--radius-card)] border border-white/15 bg-background/35 p-4 backdrop-blur-sm">
              <p className="text-xs font-semibold text-foreground-muted">Internet pulse</p>
              <p className="mt-1 text-2xl font-semibold text-foreground">Very online</p>
            </div>
            <div className="rounded-[var(--radius-card)] border border-white/15 bg-background/35 p-4 backdrop-blur-sm">
              <p className="text-xs font-semibold text-foreground-muted">Ideas moving</p>
              <p className="mt-1 text-2xl font-semibold text-accent-cyan">24 right now</p>
            </div>
          </div>
        </div>
      </section>

      <section id="trending-now" className="scroll-mt-24" aria-labelledby="trending-now-title">
        <SectionHeading
          id="trending-now-title"
          title="🔥 Trending Now"
          description="What the internet is talking about right now."
          eyebrow="Live signal"
        />
        <div className="mt-6 grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {trends.map((trend) => (
            <TrendCard
              key={trend.id}
              trend={trend}
              voted={trendVotes.includes(trend.id)}
              onVote={voteForTrend}
            />
          ))}
        </div>
      </section>

      <section aria-labelledby="community-decides-title">
        <SectionHeading
          id="community-decides-title"
          title="Community Decides"
          description="Vote for what MemeGames should build next."
        />
        <div className="premium-panel mt-6 grid gap-3 rounded-[var(--radius-panel)] p-4 sm:grid-cols-2 sm:p-6">
          {communityOptions.map((option, index) => {
            const count = communityVoteCounts[index];
            const percentage = Math.round((count / totalCommunityVotes) * 100);
            const voted = communityVotes.includes(option.id);
            const accent = accentStyles[option.accent];

            return (
              <article key={option.id} className="premium-panel-soft rounded-[var(--radius-card)] p-4 sm:p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className={`text-xs font-semibold   ${accent.text}`}>{option.category}</p>
                    <h3 className="mt-1 text-xl font-semibold text-foreground">{option.title}</h3>
                  </div>
                  <span className="shrink-0 text-sm font-semibold text-foreground-muted">{count.toLocaleString("en-US")}</span>
                </div>
                <div className="mt-5 h-2 overflow-hidden rounded-[var(--radius-pill)] bg-border" role="progressbar" aria-label={`${option.title} has ${percentage}% of community votes`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percentage}>
                  <div className={`h-full rounded-[var(--radius-pill)] ${accent.bar}`} style={{ width: `${percentage}%` }} />
                </div>
                <div className="mt-4 flex items-center justify-between gap-4">
                  <span className="text-xs font-semibold text-foreground-muted">{percentage}% of votes</span>
                  <Button variant={voted ? "secondary" : "outline"} size="sm" onClick={() => voteForCommunityOption(option.id)} disabled={voted} aria-pressed={voted}>
                    {voted ? "Voted" : "Vote"}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <div id="just-dropped" className="scroll-mt-24">
        <GameSlider
          title="⚡ Just Dropped"
          description="Fresh games inspired by what’s happening online."
          games={justDroppedGames}
          ctaLabel="Explore $WTF Legacy"
          ctaHref="/wtf-legacy?category=new"
        />
      </div>

      <section aria-labelledby="internet-pulse-title">
        <SectionHeading
          id="internet-pulse-title"
          title="Internet Pulse"
          description="A quick look at what is moving across MemeGames."
        />
        <div className="premium-panel mt-6 overflow-hidden rounded-[var(--radius-panel)]">
          <ul className="divide-y divide-border">
            {liveActivities.map((activity) => {
              const accent = accentStyles[activity.accent];
              return (
                <li key={activity.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-4 sm:px-5">
                  <span className={`size-2 rounded-full ${accent.dot}`} aria-hidden="true" />
                  <div className="min-w-0 sm:flex sm:items-center sm:justify-between sm:gap-4">
                    <p className="text-sm font-semibold text-foreground">{activity.message}</p>
                    <Badge variant={activity.accent} className="mt-2 sm:mt-0">{activity.label}</Badge>
                  </div>
                  <time className="text-xs font-semibold text-foreground-muted">{activity.time}</time>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="premium-panel rounded-[var(--radius-panel)] p-5 sm:p-8" aria-labelledby="trend-flow-title">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <h2 id="trend-flow-title" className="text-3xl font-semibold leading-none tracking-[-0.035em] text-foreground">
            From Trend<br />To Game
          </h2>
          <p className="max-w-sm text-sm leading-6 text-foreground-muted">Community momentum becomes something everyone can play.</p>
        </div>
        <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {flowSteps.map((step, index) => {
            const accent = accentStyles[step.accent];
            return (
              <li key={step.number} className={`relative rounded-[var(--radius-card)] border p-4 ${accent.surface}`}>
                <div className="flex items-center justify-between gap-3">
                  <span className={`text-2xl font-semibold ${accent.text}`}>{step.number}</span>
                  <span className="text-xl text-foreground" aria-hidden="true"><SymbolIcon symbol={step.symbol} size={20} /></span>
                </div>
                <p className="mt-5 text-sm font-semibold text-foreground">{step.title}</p>
                {index < flowSteps.length - 1 ? (
                  <span className="absolute -right-2 top-1/2 z-10 hidden -translate-y-1/2 text-foreground-muted lg:block" aria-hidden="true">›</span>
                ) : null}
              </li>
            );
          })}
        </ol>
      </section>

      <section className="live-final-cta relative overflow-hidden rounded-[var(--radius-feature)] border border-primary/35 bg-[radial-gradient(circle_at_85%_25%,rgba(255,79,191,0.18),transparent_26%),linear-gradient(135deg,rgba(72,27,126,0.92),var(--surface)_58%,rgba(13,48,74,0.92))] px-6 py-12 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_22px_48px_rgba(3,6,15,0.28)] sm:px-10 sm:py-16">
        <div className="hero-art-grid absolute inset-0 opacity-45" aria-hidden="true" />
        <div className="relative mx-auto max-w-2xl">
          <h2 className="text-3xl font-semibold leading-[0.95] tracking-[-0.04em] text-foreground sm:text-5xl">
            See Something<br />We Should Turn<br />Into A Game?
          </h2>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button ref={openButtonRef} size="lg" onClick={openModal}>Submit A Meme</Button>
            <ButtonLink href="/wtf-legacy" variant="outline" size="lg">Explore $WTF Legacy</ButtonLink>
          </div>
        </div>
      </section>

      {isModalOpen ? (
        <div className={`fixed inset-0 z-[100] flex items-center justify-center p-4 transition-opacity duration-200 ease-out motion-reduce:transition-none ${isModalVisible ? "opacity-100" : "pointer-events-none opacity-0"}`}>
          <button type="button" className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={closeModal} aria-label="Close submit meme dialog" tabIndex={-1} />
          <div ref={modalRef} role="dialog" aria-modal="true" aria-labelledby="submit-meme-title" className={`premium-panel relative z-10 max-h-[calc(100svh-2rem)] w-full max-w-lg overflow-y-auto rounded-[var(--radius-panel)] p-5 transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none sm:p-6 ${isModalVisible ? "scale-100 opacity-100" : "scale-[0.98] opacity-0"}`}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="type-label text-accent-purple">Community signal</p>
                <h2 id="submit-meme-title" className="mt-1 text-2xl font-semibold text-foreground">Submit a meme</h2>
              </div>
              <Button ref={closeButtonRef} variant="ghost" size="sm" className="size-9 px-0 text-xl" onClick={closeModal} aria-label="Close dialog">×</Button>
            </div>

            {isSubmitted ? (
              <div className="py-12 text-center" aria-live="polite">
                <p className="mt-4 text-2xl font-semibold text-foreground">Submitted</p>
                <p className="mt-2 text-sm text-foreground-muted">Your idea is now part of the local preview.</p>
                <Button className="mt-6" variant="outline" onClick={closeModal}>Done</Button>
              </div>
            ) : (
              <form className="mt-6 space-y-4" onSubmit={(event) => { event.preventDefault(); setIsSubmitted(true); }}>
                <div>
                  <label htmlFor="meme-title" className="type-label text-foreground">Meme or trend title</label>
                  <input id="meme-title" name="title" required className="interactive-field mt-2 h-12 w-full rounded-[var(--radius-control)] border border-border-strong bg-surface-elevated px-4 text-foreground outline-none placeholder:text-foreground-muted" placeholder="What is happening?" />
                </div>
                <div>
                  <label htmlFor="meme-description" className="type-label text-foreground">Short description</label>
                  <textarea id="meme-description" name="description" required rows={4} className="interactive-field mt-2 w-full resize-y rounded-[var(--radius-control)] border border-border-strong bg-surface-elevated px-4 py-3 text-foreground outline-none placeholder:text-foreground-muted" placeholder="Why would this make a fun game?" />
                </div>
                <div>
                  <label htmlFor="meme-source" className="type-label text-foreground">Source URL <span className="font-normal text-foreground-muted">(optional)</span></label>
                  <input id="meme-source" name="source" type="url" className="interactive-field mt-2 h-12 w-full rounded-[var(--radius-control)] border border-border-strong bg-surface-elevated px-4 text-foreground outline-none placeholder:text-foreground-muted" placeholder="https://" />
                </div>
                <Button type="submit" size="lg" className="w-full">Submit Meme</Button>
              </form>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
