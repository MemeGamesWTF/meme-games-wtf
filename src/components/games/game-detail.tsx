"use client";

import { useMemo, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GameSlider } from "@/components/games/game-slider";
import { RunResultPanel } from "@/components/games/run-result-panel";
import { useGameProgression, type GameCampaign } from "@/components/games/use-game-progression";
import {
  EngagementStats,
  GameComments,
  GameSocialActions,
  useGameSocial,
} from "@/components/games/game-social";
import { allGames, type Game, type GameAccent } from "@/data/games";

type GameDetailProps = {
  game: Game;
  relatedGames: Game[];
  campaign?: GameCampaign;
};

type PlayState = "ready" | "loading" | "playing" | "complete";

const accentStyles: Record<
  GameAccent,
  { background: string; border: string; glow: string; solid: string; text: string }
> = {
  purple: {
    background: "from-accent-purple/35 via-primary/15 to-[#090b13]",
    border: "border-accent-purple/50",
    glow: "bg-accent-purple/20",
    solid: "bg-accent-purple",
    text: "text-accent-purple",
  },
  cyan: {
    background: "from-accent-cyan/30 via-primary/10 to-[#090b13]",
    border: "border-accent-cyan/50",
    glow: "bg-accent-cyan/20",
    solid: "bg-accent-cyan",
    text: "text-accent-cyan",
  },
  lime: {
    background: "from-accent-lime/25 via-primary/10 to-[#090b13]",
    border: "border-accent-lime/50",
    glow: "bg-accent-lime/20",
    solid: "bg-accent-lime",
    text: "text-accent-lime",
  },
  pink: {
    background: "from-accent-pink/30 via-primary/10 to-[#090b13]",
    border: "border-accent-pink/50",
    glow: "bg-accent-pink/20",
    solid: "bg-accent-pink",
    text: "text-accent-pink",
  },
};

const reactionDefaults = [
  { symbol: "🔥", label: "Fire", count: 0 },
  { symbol: "😂", label: "Funny", count: 0 },
  { symbol: "🤯", label: "Mind blown", count: 0 },
  { symbol: "💀", label: "Skull", count: 0 },
];

function getGameMark(title: string) {
  return title
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function getGameSymbol(game: Game) {
  const subject = `${game.title} ${game.category}`.toLowerCase();

  if (/(racing|racer|racers|karts)/.test(subject)) return "🏎️";
  if (/(physics|gravity)/.test(subject)) return "⚛️";
  if (/(ai|algorithm)/.test(subject)) return "🤖";
  if (/(brainrot|meme)/.test(subject)) return "🧠";
  if (/(reaction|reflex|tap)/.test(subject)) return "⚡";
  if (/(arena|battle|league)/.test(subject)) return "🏆";

  return "🎮";
}

function getMockStats(game: Game) {
  const seed = game.slug.split("").reduce((total, character) => total + character.charCodeAt(0), 0);

  return {
    bestScore: (12000 + (seed % 8500)).toLocaleString("en-US"),
    todayPlayers: (820 + (seed % 2300)).toLocaleString("en-US"),
    rank: game.rank ? `#${game.rank}` : `#${(seed % 90) + 10}`,
  };
}

export function GameDetail({ game, relatedGames, campaign }: GameDetailProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [playState, setPlayState] = useState<PlayState>("ready");
  const [reactions, setReactions] = useState(reactionDefaults);
  const accent = accentStyles[game.accent];
  const stats = useMemo(() => getMockStats(game), [game]);
  const social = useGameSocial(game);
  const progression = useGameProgression(game, campaign);
  const recentGames = useMemo(
    () => social.recentSlugs
      .map((slug) => allGames.find((item) => item.slug === slug))
      .filter((item): item is Game => Boolean(item)),
    [social.recentSlugs],
  );

  async function startGame() {
    if (playState === "loading" || progression.starting) return;

    setPlayState("loading");
    void social.recordPlay();
    const started = await progression.startSession();
    setPlayState(started ? "playing" : "ready");
  }

  async function completeDemoRun() {
    if (progression.submitting) return;
    const randomValue = new Uint32Array(1);
    crypto.getRandomValues(randomValue);
    const score = 12_000 + (randomValue[0] % 48_001);
    await progression.submitScore(score);
    setPlayState("complete");
  }

  async function enterFullscreen() {
    try {
      await frameRef.current?.requestFullscreen();
    } catch {
      // Browsers may block fullscreen outside a direct user gesture.
    }
  }

  function addReaction(index: number) {
    setReactions((current) =>
      current.map((reaction, reactionIndex) =>
        reactionIndex === index
          ? { ...reaction, count: reaction.count + 1 }
          : reaction,
      ),
    );
  }

  const gameStats = [
    { label: "Best Score", value: stats.bestScore },
    { label: "Today’s Players", value: stats.todayPlayers },
    { label: "World Rank", value: stats.rank },
    {
      label: "Your Best",
      value: progression.signedIn
        ? progression.loadingProgress
          ? "—"
          : progression.progress?.bestScore?.toLocaleString("en-US") ?? "No score"
        : "Sign in",
    },
  ];

  return (
    <article className="min-w-0 space-y-12 sm:space-y-14">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {game.badge ? <Badge variant={game.accent}>{game.badge}</Badge> : null}
            <span className="type-label text-foreground-muted">{game.category}</span>
          </div>
          <h1 className="mt-3 type-page-heading text-foreground">{game.title}</h1>
          <p className="mt-2 text-sm font-semibold text-foreground-muted">
            By {game.creator ?? "MemeGames Studio"}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant={social.isFavorite ? "secondary" : "outline"}
            size="sm"
            onClick={() => void social.toggleFavorite()}
            aria-pressed={social.isFavorite}
            aria-label={social.isFavorite ? `Remove ${game.title} from favorites` : `Add ${game.title} to favorites`}
          >
            {social.isFavorite ? "Favorited" : "Favorite"}
          </Button>
        </div>
      </header>

      {campaign ? (
        <div className="rounded-[var(--radius-control)] border border-accent-cyan/35 bg-accent-cyan/8 px-4 py-3 text-sm font-semibold text-foreground" role="status">
          Triathlon stage · One valid run · Return to the Triathlon after completion
        </div>
      ) : null}

      <section className="space-y-3" aria-label={`${game.title} social activity`}>
        <EngagementStats metrics={social.metrics} loading={social.loading} />
        <div className="flex flex-col gap-3 rounded-[var(--radius-control)] border border-border bg-surface/70 p-3 sm:flex-row sm:items-center sm:justify-between">
          <GameSocialActions
            game={game}
            isLiked={social.isLiked}
            feedback={social.shareFeedback}
            requiresSignIn={social.requiresSignIn}
            onLike={() => void social.toggleLike()}
            onComment={() => {
              const comments = document.getElementById("community-comments");
              comments?.scrollIntoView({
                behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
                block: "start",
              });
            }}
            onShare={social.shareGame}
            onCopy={social.copyLink}
            onShareX={social.shareOnX}
          />
          <p className="text-xs font-semibold leading-5 text-foreground-subtle">
            {social.backendMode ? "LIVE PLATFORM ACTIVITY" : "LOCAL DEMO MODE · Activity stays on this browser"}
          </p>
        </div>
        {social.error ? (
          <div className="rounded-[var(--radius-control)] border border-accent-pink/30 bg-accent-pink/5 p-3 sm:flex sm:items-center sm:justify-between sm:gap-4" role="status">
            <p className="text-sm font-semibold text-accent-pink">{social.error}</p>
            <Button variant="outline" size="sm" className="mt-3 sm:mt-0" onClick={() => void social.retry()}>Try Again</Button>
          </div>
        ) : null}
      </section>

      <section aria-label={`${game.title} game player`}>
        <div
          ref={frameRef}
          className={`relative h-60 overflow-hidden rounded-[var(--radius-feature)] border bg-[#090b13] shadow-2xl shadow-background/35 sm:h-auto sm:aspect-video ${accent.border}`}
        >
          <div className={`absolute inset-0 bg-gradient-to-br ${accent.background}`} aria-hidden="true" />
          <div className="hero-art-grid absolute inset-0 opacity-60" aria-hidden="true" />
          <div className={`absolute left-[8%] top-[14%] size-40 rounded-full blur-3xl ${accent.glow}`} aria-hidden="true" />
          <div className={`absolute bottom-[8%] right-[8%] size-52 rounded-full blur-3xl ${accent.glow}`} aria-hidden="true" />

          <Button
            variant="ghost"
            size="sm"
            className="absolute right-3 top-3 z-10 border border-white/15 bg-black/25 text-white hover:bg-black/45 sm:right-4 sm:top-4"
            onClick={enterFullscreen}
            aria-label={`Open ${game.title} in fullscreen`}
          >
            Fullscreen
          </Button>

          <div className="relative flex h-full flex-col items-center justify-center px-5 text-center text-white">
            {playState === "ready" ? (
              <>
                <div className={`relative mb-5 flex size-24 items-center justify-center rounded-3xl border bg-black/30 text-5xl font-semibold shadow-2xl shadow-black/25 backdrop-blur-sm sm:size-28 sm:text-6xl ${accent.border}`} aria-hidden="true">
                  {getGameSymbol(game)}
                  <span className={`absolute -bottom-2 -right-2 rounded-lg border border-white/15 bg-background/85 px-2 py-1 text-xs ${accent.text}`}>{getGameMark(game.title)}</span>
                </div>
                <p className="text-2xl font-semibold tracking-tight sm:text-4xl">{game.title}</p>
                <p className="mt-2 max-w-md text-sm text-white/70 sm:text-base">Ready for a quick run?</p>
                <Button size="lg" className="mt-6 min-w-40" onClick={() => void startGame()} disabled={progression.starting} aria-label={`Play ${game.title}`}>
                  {progression.starting ? "Starting..." : "Play Game"}
                </Button>
              </>
            ) : playState === "loading" ? (
              <div aria-live="polite">
                <span className={`game-loading-orb mx-auto block size-3 rounded-full ${accent.solid} ${accent.text}`} aria-hidden="true" />
                <p className="mt-4 text-xl font-semibold sm:text-2xl">GAME LOADING...</p>
              </div>
            ) : playState === "playing" ? (
              <div aria-live="polite">
                <p className="text-2xl font-semibold sm:text-4xl">PRACTICE RUN</p>
                <p className="mt-3 text-sm text-white/70 sm:text-base">This placeholder demonstrates the real score integration safely.</p>
                <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
                  <Button size="sm" onClick={() => void completeDemoRun()} disabled={progression.submitting}>{progression.submitting ? "Saving Run..." : "Complete Demo Run"}</Button>
                  <Button variant="outline" size="sm" className="border-white/25 text-white hover:bg-white/10" onClick={() => void startGame()} disabled={progression.starting}>Restart Preview</Button>
                </div>
              </div>
            ) : (
              <div aria-live="polite">
                <p className="text-2xl font-semibold sm:text-4xl">RUN COMPLETE</p>
                <p className="mt-3 text-sm text-white/70 sm:text-base">Your result is ready below.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {progression.result ? (
        <RunResultPanel
          result={progression.result}
          error={progression.error}
          submitting={progression.submitting}
          onPlayAgain={() => void startGame()}
          onRetry={() => void progression.submitScore(progression.result?.score ?? 0)}
          onShare={() => void social.shareScore(progression.result?.score ?? 0)}
          allowReplay={!campaign}
          returnHref={campaign ? "/triathlon" : undefined}
        />
      ) : progression.error ? (
        <div className="rounded-[var(--radius-card)] border border-accent-pink/30 bg-accent-pink/5 p-4 text-sm font-semibold text-accent-pink" role="status">{progression.error}</div>
      ) : null}

      <section aria-label="Game statistics" className="premium-panel grid grid-cols-2 overflow-hidden rounded-[var(--radius-panel)] sm:grid-cols-4">
        {gameStats.map((stat, index) => (
          <div key={stat.label} className={`p-4 sm:p-5 ${index % 2 !== 0 ? "border-l border-border" : ""} ${index >= 2 ? "border-t border-border sm:border-t-0" : ""} ${index > 0 ? "sm:border-l sm:border-border" : ""}`}>
            <p className="text-lg font-semibold text-foreground sm:text-xl">{stat.value}</p>
            <p className="mt-1 text-xs font-semibold text-foreground-muted">{stat.label}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(16rem,0.75fr)]">
        <div className="space-y-5">
          <section className="premium-panel rounded-[var(--radius-panel)] p-5 sm:p-6" aria-labelledby="about-game-title">
            <h2 id="about-game-title" className="type-section-heading text-foreground">About This Game</h2>
            <p className="mt-4 max-w-3xl leading-7 text-foreground-muted">{game.description}</p>
          </section>

          <section className="premium-panel rounded-[var(--radius-panel)] p-5 sm:p-6" aria-labelledby="how-to-play-title">
            <h2 id="how-to-play-title" className="type-section-heading text-foreground">How To Play</h2>
            <dl className="mt-5 grid gap-3 sm:grid-cols-3">
              {[
                ["Move", "Arrow Keys / WASD"],
                ["Action", "Space"],
                ["Restart", "R"],
              ].map(([action, control]) => (
                <div key={action} className="premium-panel-soft rounded-[var(--radius-control)] p-4">
                  <dt className="text-xs font-semibold text-foreground-muted">{action}</dt>
                  <dd className="mt-1 font-semibold text-foreground">{control}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <aside className="space-y-5">
          <section className="rounded-[var(--radius-panel)] border border-primary/35 bg-gradient-to-b from-primary/20 to-surface p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_14px_30px_rgba(139,61,255,0.12)]" aria-labelledby="personal-best-title">
            <h2 id="personal-best-title" className="text-xs font-semibold text-accent-purple">Your Best</h2>
            <p className="mt-3 text-3xl font-semibold text-foreground">{progression.signedIn ? progression.loadingProgress ? "—" : progression.progress?.bestScore?.toLocaleString("en-US") ?? "No score yet" : "Not saved"}</p>
            <p className="mt-6 text-xs font-semibold text-foreground-muted">MemeRank</p>
            <p className="mt-1 text-xl font-semibold text-foreground">{progression.signedIn ? progression.progress?.memeRank ?? "Loading..." : "Sign in to rank"}</p>
            <p className="mt-4 text-xs leading-5 text-foreground-muted">{progression.signedIn ? "Only valid saved runs update your personal best and permanent XP." : "Guest runs stay local. Sign in to save scores and progression."}</p>
          </section>

          <section className="premium-panel rounded-[var(--radius-panel)] p-5" aria-labelledby="reactions-title">
            <h2 id="reactions-title" className="text-sm font-semibold text-foreground">Reactions</h2>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {reactions.map((reaction, index) => (
                <Button
                  key={reaction.symbol}
                  variant="secondary"
                  size="lg"
                  onClick={() => addReaction(index)}
                  className="gap-2 px-3"
                  aria-label={`React with ${reaction.label}. ${reaction.count} reactions`}
                >
                  <span className="text-xl" aria-hidden="true">{reaction.symbol}</span>
                  <span className="text-xs text-foreground-muted">{reaction.count}</span>
                </Button>
              ))}
            </div>
          </section>
        </aside>
      </div>

      <GameComments
        game={game}
        comments={social.comments}
        backendMode={social.backendMode}
        signedIn={social.signedIn}
        loading={social.loading}
        error={social.error}
        onPost={social.postComment}
        onDelete={social.deleteComment}
        onRetry={social.retry}
      />

      <section className="rounded-[var(--radius-panel)] border border-accent-cyan/30 bg-gradient-to-r from-accent-cyan/10 via-surface to-primary/15 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-6" aria-labelledby="challenge-title">
        <div>
          <h2 id="challenge-title" className="text-xl font-semibold tracking-tight text-foreground">Think You Can Do Better?</h2>
          <p className="mt-1 text-sm text-foreground-muted">Challenge your friends and beat their score.</p>
        </div>
        <Button className="mt-5 w-full sm:mt-0 sm:w-auto" onClick={social.shareGame}>Challenge A Friend</Button>
      </section>

      <GameSlider
        title="You Might Also Like"
        description="More quick games with the same energy."
        games={relatedGames}
      />

      {recentGames.length > 0 ? (
        <GameSlider
          title="Recently Played"
          description="Jump back into your latest games."
          games={recentGames}
        />
      ) : null}
    </article>
  );
}
