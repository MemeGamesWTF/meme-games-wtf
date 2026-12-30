"use client";

import { useEffect, useState } from "react";
import { useAccount } from "@/components/auth/auth-provider";
import { useLeaderboard } from "@/components/leaderboard/use-leaderboard";
import { useTriathlonProgress } from "@/components/triathlon/use-triathlon-progress";
import { AppIcon } from "@/components/ui/app-icon";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { SkeletonBlock } from "@/components/ui/skeleton";
import { competitionStateCopy } from "@/lib/competitions";
import { leaderboardPlayerName, type LeaderboardEntry, type LeaderboardResponse } from "@/lib/leaderboard";
import type { TriathlonProgress, TriathlonStageProgress } from "@/lib/triathlon";
import { SymbolIcon } from "@/components/ui/symbol-icon";

type Tab = "games" | "leaderboard" | "how-to-play";

const tabs: Array<{ id: Tab; label: string }> = [
  { id: "games", label: "Games" },
  { id: "leaderboard", label: "Leaderboard" },
  { id: "how-to-play", label: "How To Play" },
];

type PlaceholderTriathlonGame = {
  slug: "meme-sprint" | "chaos-stack" | "last-meme-standing";
  title: string;
  description: string;
  category: string;
  symbol: string;
  art: string;
  border: string;
  glow: string;
  text: string;
};

const placeholderTriathlonGames: PlaceholderTriathlonGame[] = [
  {
    slug: "meme-sprint",
    title: "Meme Sprint",
    description: "Race through internet chaos and push for the highest score.",
    category: "Speed",
    symbol: "⚡",
    art: "from-accent-purple via-[#6548ff] to-accent-cyan",
    border: "border-accent-cyan/50",
    glow: "bg-accent-cyan/25",
    text: "text-accent-cyan",
  },
  {
    slug: "chaos-stack",
    title: "Chaos Stack",
    description: "Stack the chaos, survive the pressure and build your score.",
    category: "Skill",
    symbol: "▰",
    art: "from-accent-pink via-accent-purple to-[#25114d]",
    border: "border-accent-pink/45",
    glow: "bg-accent-pink/25",
    text: "text-accent-pink",
  },
  {
    slug: "last-meme-standing",
    title: "Last Meme Standing",
    description: "The final Triathlon stage. Survive, score and finish your run.",
    category: "Survival",
    symbol: "✹",
    art: "from-[#f4b942] via-accent-purple to-[#241044]",
    border: "border-[#f4b942]/45",
    glow: "bg-[#f4b942]/25",
    text: "text-[#f4b942]",
  },
];

const placeholderStageProgress: TriathlonStageProgress[] = placeholderTriathlonGames.map((game, index) => ({
  position: index + 1,
  slug: game.slug,
  title: game.title,
  status: index === 0 ? "available" : "locked",
  rawScore: null,
  score: null,
  completedAt: null,
}));

function formatScore(score: number) {
  return score.toLocaleString("en-US");
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

function initials(name: string) {
  return name.replace(/^@/, "").split(/[\s_]+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase() || "MG";
}

function StageCard({ game, stage, index, competitionLive }: { game: PlaceholderTriathlonGame; stage: TriathlonStageProgress; index: number; competitionLive: boolean }) {
  const completed = stage.status === "completed";
  const locked = stage.status === "locked";
  const available = stage.status === "available" || stage.status === "in_progress";
  const previousTitle = placeholderTriathlonGames[index - 1]?.title;

  return (
    <li className="relative min-w-0">
      <article className={`interactive-card group flex h-full flex-col overflow-hidden rounded-[var(--radius-feature)] border bg-surface shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_18px_38px_rgba(3,6,15,0.2)] motion-reduce:transform-none ${available ? `${game.border} ring-1 ring-primary/35 shadow-[0_20px_52px_rgba(139,61,255,0.18)]` : completed ? "border-accent-lime/35" : "border-border"}`}>
        <div className={`relative aspect-[16/9] overflow-hidden bg-gradient-to-br ${game.art} ${locked ? "saturate-[0.45] brightness-[0.58]" : ""}`} role="img" aria-label={`Placeholder artwork for ${game.title}`}>
          <div className="hero-art-grid absolute inset-0 opacity-60" aria-hidden="true" />
          <div className={`absolute -right-10 -top-10 size-36 rounded-full blur-3xl ${game.glow}`} aria-hidden="true" />
          <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
            <span className="interactive-card-art flex size-24 rotate-3 items-center justify-center rounded-[var(--radius-panel)] border border-white/25 bg-black/20 text-5xl text-white shadow-2xl backdrop-blur-sm transition-transform duration-[var(--motion-standard)] [transition-timing-function:var(--ease-premium)] motion-reduce:transition-none"><SymbolIcon symbol={game.symbol} size={44} /></span>
            <span className="absolute bottom-4 right-4 text-5xl font-semibold text-white/15">0{index + 1}</span>
          </div>
          <span className="absolute left-4 top-4 rounded-[var(--radius-pill)] border border-white/20 bg-background/75 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">Game {String(index + 1).padStart(2, "0")}</span>
          {locked ? <span className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white" aria-label="Locked"><AppIcon name="lock" size={17} /></span> : null}
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0"><p className={`type-label  ${game.text}`}>{game.category}</p><h3 className={`mt-1 text-2xl font-semibold  tracking-tight ${locked ? "text-foreground-muted" : "text-foreground"}`}>{game.title}</h3></div>
            <Badge variant={completed ? "lime" : available ? "purple" : "default"} className="gap-1.5">
              {completed ? <AppIcon name="check" size={13} /> : locked ? <AppIcon name="lock" size={13} /> : null}
              {completed ? "Completed" : locked ? "Locked" : "Current Stage"}
            </Badge>
          </div>
          <p className="mt-3 line-clamp-2 text-sm leading-6 text-foreground-muted">{game.description}</p>

          {completed ? (
            <dl className="mt-5 rounded-[var(--radius-control)] border border-accent-lime/25 bg-accent-lime/8 p-4">
              <dt className="text-xs font-semibold text-foreground-muted">Stage score</dt>
              <dd className="mt-1 text-2xl font-semibold text-foreground">{stage.score === null ? "—" : formatScore(stage.score)}</dd>
              {stage.completedAt ? <dd className="mt-1 text-xs font-semibold text-foreground-subtle">Completed {formatDate(stage.completedAt)}</dd> : null}
            </dl>
          ) : locked ? (
            <p className="mt-5 rounded-[var(--radius-control)] border border-border bg-surface-elevated p-4 text-sm font-semibold leading-6 text-foreground-muted">Complete {previousTitle ?? "the previous game"} to unlock.</p>
          ) : (
            <p className="mt-5 rounded-[var(--radius-control)] border border-primary/25 bg-primary/8 p-4 text-sm font-semibold text-foreground">Your next Triathlon stage is ready.</p>
          )}

          <div className="mt-auto pt-5">
            {available && competitionLive ? <ButtonLink href={`/games/${game.slug}?mode=triathlon&campaign=meme-triathlon-01`} className="w-full">Play Now</ButtonLink> : <Button disabled className="w-full" variant={completed ? "secondary" : "outline"}>{completed ? "Stage Closed" : available ? "Competition Closed" : "Locked"}</Button>}
          </div>
        </div>
      </article>

      {index < placeholderTriathlonGames.length - 1 ? <span className={`pointer-events-none absolute left-1/2 top-full z-10 flex h-4 -translate-x-1/2 items-center justify-center lg:left-full lg:top-1/2 lg:h-auto lg:w-4 lg:-translate-y-1/2 lg:translate-x-0 ${completed ? "text-accent-lime" : "text-border-strong"}`} aria-hidden="true"><span className="lg:hidden">↓</span><span className="hidden lg:inline">→</span></span> : null}
    </li>
  );
}

function GamesTab({ progress, leaderboard, loading, competitionLive }: { progress: TriathlonProgress | null; leaderboard: LeaderboardResponse | null; loading: boolean; competitionLive: boolean }) {
  const current = leaderboard?.currentUser ?? null;
  const stages = progress?.stages.length === 3 ? progress.stages : placeholderStageProgress;
  const completed = progress?.completed ?? false;
  const combinedScore = progress?.combinedScore ?? 0;
  const displayStage = completed ? 3 : Math.min(progress?.currentStage ?? 1, 3);
  return (
    <div aria-busy={loading}>
      {loading ? <span className="sr-only" role="status">Loading saved Triathlon progress. Showing the default campaign stages.</span> : null}
      <section className={`premium-panel rounded-[var(--radius-panel)] p-5 sm:p-6 ${completed ? "border-accent-lime/35" : ""}`} aria-labelledby="your-triathlon-title">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div><p className="type-label text-accent-purple">Your Triathlon</p><h2 id="your-triathlon-title" className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{completed ? "Triathlon Complete" : `Stage ${displayStage} is ready`}</h2></div>
          <dl className="grid grid-cols-3 gap-2 sm:min-w-[27rem]">{[["Stage", `${displayStage} / 3`], ["Combined score", formatScore(combinedScore)], ["Current rank", current ? `#${current.rank}` : "—"]].map(([label, value]) => <div key={label} className="rounded-[var(--radius-control)] border border-border bg-surface-elevated p-3 text-center"><dt className="text-[0.65rem] font-semibold text-foreground-muted">{label}</dt><dd className="mt-1 text-base font-semibold text-foreground sm:text-lg">{value}</dd></div>)}</dl>
        </div>
      </section>
      <ol className="mt-6 grid items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3">{placeholderTriathlonGames.map((game, index) => <StageCard key={game.slug} game={game} stage={stages[index] ?? placeholderStageProgress[index]} index={index} competitionLive={competitionLive} />)}</ol>
    </div>
  );
}

function PlayerPosition({ entry, signedIn, profileName, memeRank }: { entry: LeaderboardEntry | null; signedIn: boolean; profileName: string; memeRank: string }) {
  if (!signedIn) return <div className="rounded-[var(--radius-panel)] border border-primary/35 bg-primary/8 p-6 text-center"><p className="font-semibold text-foreground">Sign in to see your Triathlon rank.</p></div>;
  const name = entry ? leaderboardPlayerName(entry) : profileName;
  return (
    <section className="premium-panel rounded-[var(--radius-panel)] border-primary/40 p-5 shadow-[inset_3px_0_0_var(--primary)] sm:p-6" aria-labelledby="your-position-title">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-4"><span className="flex size-14 shrink-0 items-center justify-center rounded-full border border-primary/35 bg-primary/15 text-lg font-semibold text-accent-purple" aria-hidden="true">{initials(name)}</span><div className="min-w-0"><p className="type-label text-accent-purple">Your Position</p><h2 id="your-position-title" className="mt-1 truncate text-xl font-semibold text-foreground">{name}</h2><p className="text-sm font-semibold text-foreground-muted">{entry?.memeRank ?? memeRank}</p></div></div>
        <dl className="grid grid-cols-3 gap-2 sm:min-w-[22rem]">{[["Rank", entry ? `#${entry.rank}` : "—"], ["Score", entry ? formatScore(entry.score) : "—"], ["Progress", `${entry?.gamesCompleted ?? 0} / 3`]].map(([label, value]) => <div key={label} className="rounded-[var(--radius-control)] border border-border bg-surface-elevated p-3 text-center"><dt className="text-[0.65rem] font-semibold text-foreground-muted">{label}</dt><dd className="mt-1 font-semibold text-foreground">{value}</dd></div>)}</dl>
      </div>
    </section>
  );
}

function LeaderboardTab({ leaderboard, loading }: { leaderboard: LeaderboardResponse | null; loading: boolean }) {
  const { user, profile } = useAccount();
  const entries = leaderboard?.entries ?? [];
  const profileName = profile?.username ? `@${profile.username}` : profile?.display_name || "MemeGames Player";
  return (
    <div className="space-y-6">
      <PlayerPosition entry={leaderboard?.currentUser ?? null} signedIn={Boolean(user)} profileName={profileName} memeRank={profile?.meme_rank ?? "Normie"} />
      <section aria-labelledby="top-20-title">
        <div><p className="type-label text-accent-purple">Campaign leaderboard</p><h2 id="top-20-title" className="mt-2 text-2xl font-semibold tracking-tight text-foreground">Top 20</h2></div>
        {loading ? <SkeletonBlock className="mt-5 h-80 rounded-[var(--radius-panel)]" /> : null}
        {!loading && !leaderboard ? <div className="premium-panel mt-5 rounded-[var(--radius-panel)] p-8 text-center"><p className="font-semibold text-foreground">Leaderboard unavailable.</p><p className="mt-2 text-sm text-foreground-muted">No mock entries are shown.</p></div> : null}
        {!loading && leaderboard && entries.length === 0 ? <div className="premium-panel mt-5 rounded-[var(--radius-panel)] p-8 text-center"><p className="font-semibold text-foreground">No completed stages yet.</p><p className="mt-2 text-sm text-foreground-muted">The first valid Triathlon score will appear here.</p></div> : null}
        {entries.length > 0 ? <>
          <div className="mt-5 space-y-3 md:hidden">{entries.map((entry) => <article key={entry.userId} className="premium-panel-soft rounded-[var(--radius-card)] p-4"><div className="flex items-center justify-between gap-3"><p className="truncate font-semibold text-foreground">#{entry.rank} <span className="ml-1">{leaderboardPlayerName(entry)}</span></p><span className="font-semibold text-accent-purple">{formatScore(entry.score)}</span></div><dl className="mt-3 grid grid-cols-4 gap-1 text-center">{[0, 1, 2].map((index) => <div key={index}><dt className="text-[0.6rem] font-semibold text-foreground-muted">Game 0{index + 1}</dt><dd className="mt-1 text-xs font-semibold text-foreground">{entry.gameScores?.[index] == null ? "—" : formatScore(entry.gameScores[index] as number)}</dd></div>)}<div><dt className="text-[0.6rem] font-semibold text-foreground-muted">Progress</dt><dd className="mt-1 text-xs font-semibold text-foreground">{entry.gamesCompleted}/3</dd></div></dl></article>)}</div>
          <div className="premium-panel mt-5 hidden overflow-x-auto rounded-[var(--radius-panel)] md:block"><table className="w-full min-w-[44rem] border-collapse text-left"><thead className="border-b border-border bg-surface-elevated/70 text-xs text-foreground-muted"><tr><th className="px-4 py-4">Rank</th><th className="px-4 py-4">Player</th><th className="px-4 py-4">Game 01</th><th className="px-4 py-4">Game 02</th><th className="px-4 py-4">Game 03</th><th className="px-4 py-4 text-right">Total</th></tr></thead><tbody>{entries.map((entry) => <tr key={entry.userId} className="border-b border-border/75 last:border-0"><td className="px-4 py-4 font-semibold text-foreground">#{entry.rank}</td><td className="px-4 py-4 font-semibold text-foreground">{leaderboardPlayerName(entry)}</td>{[0, 1, 2].map((index) => <td key={index} className="px-4 py-4 font-semibold text-foreground-muted">{entry.gameScores?.[index] == null ? "—" : formatScore(entry.gameScores[index] as number)}</td>)}<td className="px-4 py-4 text-right font-semibold text-foreground">{formatScore(entry.score)}</td></tr>)}</tbody></table></div>
        </> : null}
      </section>
    </div>
  );
}

function HowToPlayTab({ progress, leaderboard }: { progress: TriathlonProgress | null; leaderboard: LeaderboardResponse | null }) {
  const campaign = progress?.campaign ?? leaderboard?.competition ?? null;
  const steps = [["01", "Play Game 01", "Complete the first Triathlon game to unlock the next stage."], ["02", "Unlock Game 02", "Once Game 01 is complete, Game 02 unlocks and Game 01 closes for this run."], ["03", "Finish Game 03", "Complete all three games to finalize your Triathlon score."], ["04", "Climb The Leaderboard", "Your three game scores combine into one final Triathlon score."]];
  return (
    <div className="space-y-6">
      <section className="premium-panel rounded-[var(--radius-panel)] p-5 sm:p-6" aria-labelledby="how-it-works-title"><p className="type-label text-accent-purple">How It Works</p><h2 id="how-it-works-title" className="mt-2 text-2xl font-semibold tracking-tight text-foreground">One campaign, three games and one combined leaderboard.</h2><ol className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{steps.map(([number, title, copy]) => <li key={number} className="premium-panel-soft rounded-[var(--radius-card)] p-5"><span className="text-xl font-semibold text-accent-purple">{number}</span><h3 className="mt-4 font-semibold text-foreground">{title}</h3><p className="mt-2 text-sm leading-6 text-foreground-muted">{copy}</p></li>)}</ol></section>
      <section className="premium-panel-soft rounded-[var(--radius-panel)] p-5 sm:p-6" aria-labelledby="rewards-title"><p className="type-label text-accent-cyan">Triathlon Rewards</p><h2 id="rewards-title" className="mt-2 text-2xl font-semibold tracking-tight text-foreground">Reward details coming soon</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-foreground-muted">Campaign rewards scale with your final position when the Triathlon closes. No specific token or cash value is promised.</p></section>
      <section className="premium-panel rounded-[var(--radius-panel)] p-5 sm:p-6" aria-labelledby="campaign-info-title"><p className="type-label text-accent-purple">Campaign Info</p><h2 id="campaign-info-title" className="mt-2 text-2xl font-semibold tracking-tight text-foreground">{campaign?.name ?? "Meme Triathlon 01"}</h2>{campaign ? <dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-6">{[["Campaign status", competitionStateCopy(campaign.status).label], ["Start date", formatDate(campaign.startsAt)], ["End date", formatDate(campaign.endsAt)], ["Games", "3"], ["Your progress", progress ? `${progress.completedGames} / 3` : "—"], ["Scoring", "Combined score"]].map(([label, value]) => <div key={label} className="rounded-[var(--radius-control)] border border-border bg-surface-elevated p-4"><dt className="text-[0.65rem] font-semibold text-foreground-muted">{label}</dt><dd className="mt-2 font-semibold text-foreground">{value}</dd></div>)}</dl> : <p className="mt-4 text-sm text-foreground-muted">Campaign configuration is unavailable. No dates or eligibility details are being invented.</p>}</section>
    </div>
  );
}

export function TriathlonPage() {
  const [activeTab, setActiveTab] = useState<Tab>("games");
  const { data: leaderboard, state: leaderboardState } = useLeaderboard("triathlon", "all-time", 1, 20);
  const { data: progress, state: progressState } = useTriathlonProgress();
  const current = leaderboard?.currentUser ?? null;
  const competitionStatus = progress?.campaign.status ?? leaderboard?.competition?.status ?? "live";
  const lifecycle = competitionStateCopy(competitionStatus);
  const competitionLive = competitionStatus === "live";
  const competitionComplete = competitionStatus === "settled" || competitionStatus === "archived";

  useEffect(() => {
    function syncLeaderboardHash() {
      if (window.location.hash === "#triathlon-leaderboard") setActiveTab("leaderboard");
    }

    syncLeaderboardHash();
    window.addEventListener("hashchange", syncLeaderboardHash);
    return () => window.removeEventListener("hashchange", syncLeaderboardHash);
  }, []);

  return (
    <div className="space-y-8 sm:space-y-10">
      <section aria-labelledby="triathlon-title" className="triathlon-hero relative overflow-hidden rounded-[var(--radius-feature)] border border-primary/40 bg-[radial-gradient(circle_at_84%_18%,rgba(169,238,71,0.16),transparent_25%),radial-gradient(circle_at_64%_90%,rgba(255,79,191,0.18),transparent_30%),linear-gradient(135deg,#5e22bd,#291653_52%,#0a3555)] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.13),0_24px_56px_rgba(3,6,15,0.34)] sm:p-8 lg:p-10">
        <div className="hero-art-grid absolute inset-0 opacity-65" aria-hidden="true" />
        <div className="relative grid gap-8 lg:grid-cols-[1.12fr_0.88fr] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-3"><Badge variant="purple">Meme Triathlon 01</Badge><Badge variant={competitionLive ? "lime" : competitionComplete ? "cyan" : "default"}><span className="mr-1.5 size-1.5 rounded-full bg-current" aria-hidden="true" />{lifecycle.label}</Badge></div>
            <h1 id="triathlon-title" className="mt-6 max-w-3xl text-4xl font-semibold leading-[0.92] tracking-[-0.045em] text-white sm:text-6xl">3 games.<br />1 massive score.<br />Loads of memecoins.</h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-white/75 sm:text-lg">Three challenges. Three scores. One shot at the top.</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">{competitionLive ? <ButtonLink href="/games/meme-sprint?mode=triathlon&campaign=meme-triathlon-01" size="lg">Start Triathlon</ButtonLink> : <Button size="lg" disabled>{competitionComplete ? "Triathlon Complete" : lifecycle.label}</Button>}<ButtonLink href="#triathlon-leaderboard" variant="outline" size="lg" className="border-white/25 bg-white/5 text-white hover:bg-white/10">View Leaderboard</ButtonLink></div>
          </div>

          <div className="rounded-[var(--radius-panel)] border border-white/15 bg-black/20 p-5 shadow-2xl shadow-black/20 backdrop-blur-sm sm:p-6">
            <p className="text-xs font-semibold text-white/55">Campaign scoring</p>
            <div className="mt-4 grid grid-cols-3 gap-2" aria-label="Campaign-total scoring from three games">
              {[["LIVE", "Status"], ["3", "Games"], ["BEST", "Runs"]].map(([value, label]) => <div key={label} className="rounded-[var(--radius-control)] border border-white/12 bg-white/5 p-3 text-center sm:p-4"><p className="text-xl font-semibold text-white sm:text-2xl">{value}</p><p className="mt-1 text-[0.65rem] font-semibold text-white/55">{label}</p></div>)}
            </div>
            <dl className="mt-5 grid grid-cols-3 divide-x divide-white/12 border-t border-white/12 pt-5 text-center">
              <div className="px-2"><dt className="text-[0.65rem] font-semibold text-white/55">Your rank</dt><dd className="mt-1 text-lg font-semibold text-white">{current ? `#${current.rank}` : "—"}</dd></div>
              <div className="px-2"><dt className="text-[0.65rem] font-semibold text-white/55">Total score</dt><dd className="mt-1 text-lg font-semibold text-white">{current ? formatScore(current.score) : "—"}</dd></div>
              <div className="px-2"><dt className="text-[0.65rem] font-semibold text-white/55">Completed</dt><dd className="mt-1 text-lg font-semibold text-white">{current ? `${current.gamesCompleted} / 3` : "—"}</dd></div>
            </dl>
          </div>
        </div>
      </section>

      {!competitionLive ? <section className="premium-panel-soft rounded-[var(--radius-panel)] border-primary/30 p-5 text-center" aria-live="polite"><p className="type-label text-accent-purple">{lifecycle.label}</p><p className="mt-2 text-sm font-semibold text-foreground-muted">{lifecycle.message}</p>{leaderboard?.frozen ? <p className="mt-2 text-xs font-semibold text-accent-lime">Official frozen result · {leaderboard.rulesVersion}</p> : null}</section> : null}

      <div id="triathlon-leaderboard" className="scroll-mt-28">
        <div className="overflow-x-auto border-b border-border" role="tablist" aria-label="Triathlon sections"><div className="flex min-w-max gap-2 pb-3">{tabs.map((tab) => <button key={tab.id} type="button" role="tab" id={`triathlon-tab-${tab.id}`} aria-selected={activeTab === tab.id} aria-controls={`triathlon-panel-${tab.id}`} onClick={() => setActiveTab(tab.id)} className={`h-[42px] rounded-[var(--radius-button)] border px-5 text-sm font-semibold   transition-[background-color,border-color,color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${activeTab === tab.id ? "border-primary/45 bg-primary/15 text-accent-purple shadow-[inset_0_-2px_0_var(--primary)]" : "border-border bg-surface text-foreground-muted hover:border-primary/25 hover:text-foreground"}`}>{tab.label}</button>)}</div></div>
        <div key={activeTab} id={`triathlon-panel-${activeTab}`} role="tabpanel" aria-labelledby={`triathlon-tab-${activeTab}`} className="tab-content-enter pt-6" tabIndex={0}>
          {activeTab === "games" ? <GamesTab progress={progress} leaderboard={leaderboard} loading={progressState === "loading"} competitionLive={competitionLive} /> : null}
          {activeTab === "leaderboard" ? <LeaderboardTab leaderboard={leaderboard} loading={leaderboardState === "loading"} /> : null}
          {activeTab === "how-to-play" ? <HowToPlayTab progress={progress} leaderboard={leaderboard} /> : null}
        </div>
      </div>
    </div>
  );
}
