"use client";

import { useState, type ReactNode } from "react";
import { GameSlider } from "@/components/games/game-slider";
import { useLeaderboard } from "@/components/leaderboard/use-leaderboard";
import { AppIcon } from "@/components/ui/app-icon";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { LeaderboardSkeleton } from "@/components/ui/skeleton";
import { trendingGames } from "@/data/games";
import { leaderboardPlayerName, type LeaderboardEntry, type LeaderboardPeriod, type LeaderboardType } from "@/lib/leaderboard";

const periodTabs: Array<{ label: string; value: LeaderboardPeriod }> = [
  { label: "Today", value: "today" }, { label: "This Week", value: "week" },
  { label: "This Month", value: "month" }, { label: "All Time", value: "all-time" },
];
const typeTabs: Array<{ label: string; value: LeaderboardType }> = [
  { label: "Global", value: "global" }, { label: "Triathlon", value: "triathlon" },
  { label: "Mega Battle", value: "mega-battle" }, { label: "Legacy", value: "legacy" },
];
const scoreLabels: Record<LeaderboardType, string> = { global: "XP", triathlon: "Total", "mega-battle": "Team Points", legacy: "Total Score" };

function formatNumber(value: number) { return value.toLocaleString("en-US"); }
function initials(entry: LeaderboardEntry) { return leaderboardPlayerName(entry).replace("@", "").split(/\s|_/).map((part) => part[0]).join("").slice(0, 2).toUpperCase() || "MG"; }

function nextMemeRank(score: number) {
  if (score < 1_000) return { label: "Chronically Online", target: 1_000 };
  if (score < 5_000) return { label: "Meme Merchant", target: 5_000 };
  if (score < 20_000) return { label: "Meme Lord", target: 20_000 };
  if (score < 50_000) return { label: "Algorithm Survivor", target: 50_000 };
  return { label: "Maximum rank reached", target: null };
}

function CurrentPlayerPanel({ entry, type }: { entry: LeaderboardEntry | null; type: LeaderboardType }) {
  if (!entry) {
    return <section className="premium-panel rounded-[var(--radius-panel)] border-primary/25 p-5 sm:p-6" aria-labelledby="your-position-title"><p className="type-label text-accent-purple">Your progress</p><h2 id="your-position-title" className="mt-1 text-2xl font-semibold text-foreground">Sign in to see your rank</h2><p className="mt-3 text-sm text-foreground-muted">Public rankings are visible to everyone. Your personal position appears after sign-in.</p></section>;
  }

  const nextRank = nextMemeRank(entry.score);
  const items = type === "triathlon"
    ? [["Your rank", `#${entry.rank}`], ["Game 01", entry.gameScores?.[0] == null ? "—" : formatNumber(entry.gameScores[0])], ["Game 02", entry.gameScores?.[1] == null ? "—" : formatNumber(entry.gameScores[1])], ["Game 03", entry.gameScores?.[2] == null ? "—" : formatNumber(entry.gameScores[2])], ["Combined total", formatNumber(entry.score)]]
    : type === "mega-battle"
      ? [["Your rank", `#${entry.rank}`], ["Team", entry.teamName ?? "Joined"], ["Team points", formatNumber(entry.score)], ["Contributions", formatNumber(entry.gamesCompleted)], ["MemeRank", entry.memeRank]]
      : type === "legacy"
        ? [["Your rank", `#${entry.rank}`], ["MemeRank", entry.memeRank], ["Total score", formatNumber(entry.score)], ["Games", formatNumber(entry.gamesCompleted)]]
        : [["Your rank", `#${entry.rank}`], ["MemeRank", entry.memeRank], ["XP", formatNumber(entry.score)], ["Games", formatNumber(entry.gamesCompleted)], ["Next rank", nextRank.target ? `${nextRank.label} · ${formatNumber(nextRank.target)} XP` : nextRank.label]];

  return (
    <section className="premium-panel rounded-[var(--radius-panel)] border-primary/35 p-5 shadow-[inset_3px_0_0_var(--primary)] sm:p-6" aria-labelledby="your-position-title">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="type-label text-accent-purple">Your progress</p><h2 id="your-position-title" className="mt-1 text-2xl font-semibold text-foreground">{leaderboardPlayerName(entry)} <span className="ml-1 text-sm text-accent-purple">You</span></h2></div><Badge variant="purple">Current position #{entry.rank}</Badge></div>
      <dl className={`mt-5 grid grid-cols-2 gap-3 ${items.length >= 5 ? "lg:grid-cols-5" : "sm:grid-cols-4"}`}>{items.map(([label, value]) => <div key={label} className="rounded-[var(--radius-control)] border border-border bg-primary/5 p-3"><dt className="text-xs font-semibold text-foreground-muted">{label}</dt><dd className="mt-1 truncate font-semibold text-foreground">{value}</dd></div>)}</dl>
    </section>
  );
}

function MegaBattleTeamScore({ teams }: { teams: Array<{ id: string; name: string; score: number }> }) {
  if (teams.length < 2) return null;
  const visibleTeams = teams.slice(0, 2);
  return <section className="premium-panel-soft rounded-[var(--radius-panel)] p-5 sm:p-6" aria-labelledby="battle-team-score-title"><div className="text-center"><p className="type-label text-accent-cyan">Current battle</p><h2 id="battle-team-score-title" className="mt-1 text-2xl font-semibold text-foreground">Team Score</h2></div><div className="mx-auto mt-5 grid max-w-3xl grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-6">{visibleTeams.map((team, index) => <div key={team.id} className={index === 1 ? "text-right" : ""}><p className={`text-sm font-semibold  ${index === 0 ? "text-accent-pink" : "text-accent-cyan"}`}>{team.name}</p><p className="mt-1 text-2xl font-semibold tabular-nums text-foreground sm:text-4xl">{formatNumber(team.score)}</p></div>).reduce<ReactNode[]>((nodes, team, index) => index === 0 ? [team] : [...nodes, <span key="versus" className="text-sm font-semibold text-foreground-muted">VS</span>, team], [])}</div><p className="mt-4 text-center text-xs font-semibold text-foreground-muted">Valid team-point contributions only</p></section>;
}

function Podium({ entries, type }: { entries: LeaderboardEntry[]; type: LeaderboardType }) {
  if (entries.length < 3) return null;
  const positions = [entries[1], entries[0], entries[2]];
  return <section aria-labelledby="podium-title">
    <div className="mb-8 flex items-center justify-between gap-4"><div><p className="type-label text-accent-purple">Real player data</p><h2 id="podium-title" className="mt-1 flex items-center gap-2.5 text-2xl font-semibold text-foreground sm:text-3xl"><span className="icon-tile size-9 rounded-[0.7rem] text-warning"><AppIcon name="trophy" size={19} /></span>Top 3 Players</h2></div><span className="hidden text-xs font-semibold text-foreground-muted sm:block">Updated regularly</span></div>
    <ol className="grid items-end gap-4 md:grid-cols-3">{positions.map((entry, index) => {
      const first = entry.rank === 1;
      return <li key={entry.userId} className={`relative overflow-hidden rounded-[var(--radius-panel)] border p-5 text-center ${first ? "order-1 border-warning/45 bg-warning/8 md:order-2 md:-translate-y-4 md:min-h-80 md:p-7" : index === 0 ? "order-2 border-accent-cyan/35 bg-accent-cyan/5 md:order-1 md:min-h-72" : "order-3 border-accent-pink/35 bg-accent-pink/5 md:min-h-72"}`}><div className="hero-art-grid absolute inset-0 opacity-25" aria-hidden="true" /><div className="relative"><p className={`text-3xl font-semibold ${first ? "text-warning" : "text-accent-purple"}`}>#{entry.rank}</p><span className={`mx-auto mt-4 flex items-center justify-center rounded-full border border-primary/35 bg-primary/10 font-semibold text-primary ${first ? "size-20 text-lg" : "size-16"}`} aria-hidden="true">{initials(entry)}</span><h3 className="mt-4 truncate text-xl font-semibold text-foreground">{leaderboardPlayerName(entry)}</h3><p className="mt-1 text-sm font-semibold text-foreground-muted">{entry.memeRank}</p><p className="mt-4 text-xl font-semibold text-foreground">{formatNumber(entry.score)} <span className="text-sm text-foreground-muted">{scoreLabels[type]}</span></p>{type === "triathlon" ? <Badge variant={entry.gamesCompleted === 3 ? "lime" : "cyan"} className="mt-4">{entry.gamesCompleted} / 3 complete</Badge> : null}{type === "mega-battle" && entry.teamName ? <Badge variant={entry.teamSlug === "chaos" ? "pink" : "cyan"} className="mt-4">{entry.teamName}</Badge> : null}</div></li>;
    })}</ol>
  </section>;
}

function RankingsTable({ entries, type, currentUserId }: { entries: LeaderboardEntry[]; type: LeaderboardType; currentUserId?: string }) {
  const triathlon = type === "triathlon";
  const battle = type === "mega-battle";

  return (
    <div className="overflow-x-auto">
      <table className="leaderboard-table w-full min-w-[42rem] table-fixed text-left text-sm">
        <thead className="border-b border-border bg-surface-elevated/80 text-[0.65rem] font-semibold text-foreground-muted">
          <tr>
            <th className="w-20 px-4 py-3" scope="col">Rank</th>
            <th className="px-4 py-3" scope="col">Player</th>
            <th className="px-4 py-3" scope="col">MemeRank</th>
            {triathlon ? <><th className="px-3 py-3" scope="col">Game 01</th><th className="px-3 py-3" scope="col">Game 02</th><th className="px-3 py-3" scope="col">Game 03</th></> : null}
            {battle ? <th className="px-4 py-3" scope="col">Team</th> : null}
            {!triathlon && !battle ? <th className="px-4 py-3" scope="col">Games Completed</th> : null}
            <th className="w-36 px-4 py-3 text-right" scope="col">{scoreLabels[type]}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {entries.map((entry) => {
            const isCurrent = entry.userId === currentUserId;
            return (
              <tr key={entry.userId} data-current={isCurrent} className="leaderboard-row h-16 transition-colors duration-150 hover:bg-surface-hover/60">
                <td className="px-4 py-3 font-semibold text-foreground">#{entry.rank}</td>
                <td className="px-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-xs font-semibold text-primary" aria-hidden="true">{initials(entry)}</span>
                    <span className="truncate font-semibold text-foreground">{leaderboardPlayerName(entry)}{isCurrent ? <span className="ml-2 text-xs text-accent-purple">You</span> : null}</span>
                  </div>
                </td>
                <td className="px-4 py-3 font-semibold text-foreground-muted">{entry.memeRank}</td>
                {triathlon ? [0, 1, 2].map((index) => <td key={index} className="px-3 py-3 font-semibold text-foreground-muted">{entry.gameScores?.[index] == null ? "—" : formatNumber(entry.gameScores[index] as number)}</td>) : null}
                {battle ? <td className="px-4 py-3 font-semibold text-foreground-muted">{entry.teamName ?? "—"}</td> : null}
                {!triathlon && !battle ? <td className="px-4 py-3 font-semibold text-foreground-muted">{formatNumber(entry.gamesCompleted)}</td> : null}
                <td className="px-4 py-3 text-right font-semibold text-foreground">{formatNumber(entry.score)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function LeaderboardPage() {
  const [type, setType] = useState<LeaderboardType>("global");
  const [period, setPeriod] = useState<LeaderboardPeriod>("week");
  const [page, setPage] = useState(1);
  const { data, state, reload } = useLeaderboard(type, period, page);
  const campaignMode = type === "triathlon" || type === "mega-battle";
  const totalPages = Math.max(1, Math.ceil((data?.totalCount ?? 0) / 25));

  function chooseType(nextType: LeaderboardType) { setType(nextType); setPage(1); }
  function choosePeriod(nextPeriod: LeaderboardPeriod) { setPeriod(nextPeriod); setPage(1); }

  return <div className="space-y-12 sm:space-y-14">
    <section className="leaderboard-hero relative overflow-hidden rounded-[var(--radius-feature)] border border-primary/35 bg-[radial-gradient(circle_at_84%_20%,rgba(255,191,63,0.14),transparent_25%),radial-gradient(circle_at_72%_75%,rgba(43,217,254,0.15),transparent_30%),linear-gradient(135deg,rgba(72,27,139,0.94),var(--surface-elevated)_56%,rgba(11,38,63,0.95))] p-6 sm:p-8 lg:p-10"><div className="hero-art-grid absolute inset-0 opacity-50" aria-hidden="true" /><div className="relative grid items-end gap-8 lg:grid-cols-[1fr_auto]"><div><Badge variant="purple"><AppIcon name="trophy" size={13} className="mr-1.5" />Leaderboard</Badge><h1 className="mt-5 text-4xl font-semibold leading-[0.92] tracking-[-0.045em] text-foreground sm:text-6xl">Climb the<br />Memeboard.</h1><p className="mt-5 max-w-xl text-lg leading-7 text-foreground-muted">Real scores. Real progression. One place to see who owns the internet.</p><ButtonLink href="/wtf-legacy" size="lg" className="mt-7">Play &amp; Climb</ButtonLink></div><div className="inline-flex items-center gap-2 text-sm font-semibold text-foreground-muted"><span className="status-pulse size-2 rounded-full bg-accent-lime" aria-hidden="true" />Production score data</div></div></section>

    <section aria-label="Leaderboard controls" className="premium-panel rounded-[var(--radius-panel)] p-4 sm:p-5"><div className="flex touch-pan-x gap-2 overflow-x-auto pb-2" role="group" aria-label="Leaderboard type">{typeTabs.map((tab) => <button key={tab.value} type="button" onClick={() => chooseType(tab.value)} aria-pressed={type === tab.value} data-active={type === tab.value} className="tab-control min-h-11 shrink-0 rounded-[var(--radius-control)] border border-border bg-surface-elevated px-4 text-sm font-semibold text-foreground-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">{tab.label}</button>)}</div><div className="mt-3 flex touch-pan-x gap-2 overflow-x-auto border-t border-border pt-4" role="group" aria-label="Leaderboard time period">{periodTabs.map((tab) => <button key={tab.value} type="button" onClick={() => choosePeriod(tab.value)} disabled={campaignMode} aria-pressed={!campaignMode && period === tab.value} data-active={!campaignMode && period === tab.value} className="tab-control min-h-10 shrink-0 rounded-[var(--radius-control)] border border-transparent px-4 text-sm font-semibold text-foreground-muted disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">{tab.label}</button>)}{campaignMode ? <span className="flex min-h-10 shrink-0 items-center rounded-[var(--radius-control)] border border-primary/30 bg-primary/10 px-4 text-sm font-semibold text-primary">Campaign Total</span> : null}</div></section>

    {state === "loading" ? <LeaderboardSkeleton /> : null}
    {state === "unconfigured" ? <section className="premium-panel rounded-[var(--radius-panel)] p-7 text-center"><h2 className="text-2xl font-semibold text-foreground">Leaderboard Backend Not Configured</h2><p className="mt-3 text-foreground-muted">Apply the Step 30 Supabase migration and add the public Supabase environment variables.</p></section> : null}
    {state === "error" ? <section className="rounded-[var(--radius-panel)] border border-accent-pink/35 bg-accent-pink/5 p-7 text-center"><h2 className="text-2xl font-semibold text-foreground">Unable To Load Leaderboard</h2><p className="mt-3 text-foreground-muted">Try again. No fake rankings are shown.</p><Button variant="outline" className="mt-5" onClick={() => void reload()}>Try Again</Button></section> : null}

    {state === "ready" && data ? <div className="tab-content-enter space-y-12 sm:space-y-14">
      <CurrentPlayerPanel entry={data.currentUser} type={type} />
      {type === "mega-battle" ? <MegaBattleTeamScore teams={data.teams} /> : null}
      {type === "global" && page === 1 ? <Podium entries={data.entries.slice(0, 3)} type={type} /> : null}

      <section aria-labelledby="ranking-title">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><SectionHeading id="ranking-title" title={`${typeTabs.find((tab) => tab.value === type)?.label} Rankings`} description={campaignMode ? "Campaign-total rankings from valid completed scores." : "Rankings derived from real XP events and valid completed scores."} /><Button variant="outline" size="sm" onClick={() => void reload()}>Refresh</Button></div>
        {data.entries.length > 0 ? <div className="premium-panel mt-6 overflow-x-auto rounded-[var(--radius-panel)]"><RankingsTable entries={data.entries} type={type} currentUserId={data.currentUser?.userId} /></div> : <div className="premium-panel mt-6 rounded-[var(--radius-panel)] p-10 text-center"><h3 className="text-2xl font-semibold text-foreground">No Rankings Yet</h3><p className="mt-2 text-foreground-muted">Play MemeGames and climb the board.</p><ButtonLink href="/wtf-legacy" className="mt-5">Play Now</ButtonLink></div>}
        {data.totalCount > 25 ? <div className="mt-5 flex items-center justify-between gap-4"><Button variant="outline" disabled={page === 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>Previous</Button><span className="text-sm font-semibold text-foreground-muted">Page {page} of {totalPages}</span><Button variant="outline" disabled={page >= totalPages} onClick={() => setPage((value) => value + 1)}>Next</Button></div> : null}
      </section>
    </div> : null}

    <GameSlider title="🔥 Top Games This Week" description="Play what the leaders are playing." games={trendingGames.slice(0, 6)} ctaLabel="Explore $WTF Legacy" ctaHref="/wtf-legacy" />
  </div>;
}
