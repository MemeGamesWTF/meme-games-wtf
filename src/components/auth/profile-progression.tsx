"use client";

import { apiFetch } from "@/lib/browser-api";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useLeaderboard } from "@/components/leaderboard/use-leaderboard";
import { Button } from "@/components/ui/button";
import { SkeletonBlock } from "@/components/ui/skeleton";
import { formatRelativeTime } from "@/lib/game-social";
import { parsePlayerProgress, type PlayerProgress } from "@/lib/progression";

export function ProfileProgression() {
  const [progress, setProgress] = useState<PlayerProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const globalBoard = useLeaderboard("global", "all-time", 1, 1);
  const triathlonBoard = useLeaderboard("triathlon", "all-time", 1, 1);
  const battleBoard = useLeaderboard("mega-battle", "all-time", 1, 1);
  const legacyBoard = useLeaderboard("legacy", "all-time", 1, 1);

  const loadProgress = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await apiFetch("/api/progression", { cache: "no-store" });
      const payload: unknown = await response.json();
      const nextProgress = response.ok ? parsePlayerProgress(payload) : null;
      if (!nextProgress) throw new Error("Progress unavailable");
      setProgress(nextProgress);
    } catch {
      setProgress(null);
      setError("WE COULDN'T LOAD YOUR GAME PROGRESSION.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadProgress(), 0);
    return () => window.clearTimeout(timer);
  }, [loadProgress]);

  if (loading) {
    return <SkeletonBlock className="h-40 rounded-[var(--radius-panel)]" aria-label="Loading player progression" />;
  }

  if (error || !progress) {
    return (
      <section className="rounded-[var(--radius-panel)] border border-accent-pink/30 bg-accent-pink/5 p-5 sm:flex sm:items-center sm:justify-between sm:gap-4" aria-labelledby="progress-error-title">
        <div><h2 id="progress-error-title" className="font-semibold text-accent-pink">PROGRESSION UNAVAILABLE</h2><p className="mt-1 text-sm text-foreground-muted">Apply the Step 29 migration, then try again.</p></div>
        <Button variant="outline" size="sm" className="mt-4 sm:mt-0" onClick={() => void loadProgress()}>Try Again</Button>
      </section>
    );
  }

  return (
    <section className="premium-panel rounded-[var(--radius-panel)] p-5 sm:p-7" aria-labelledby="player-progression-title">
      <p className="type-label text-accent-lime">Permanent player progression</p>
      <h2 id="player-progression-title" className="mt-2 text-2xl font-semibold text-foreground">Game Progress</h2>
      <dl className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <ProgressStat label="XP" value={progress.xp.toLocaleString("en-US")} />
        <ProgressStat label="MemeRank" value={progress.memeRank} />
        <ProgressStat label="Games Completed" value={progress.gamesCompleted.toLocaleString("en-US")} />
        <ProgressStat label="Personal Bests" value={progress.personalBests.toLocaleString("en-US")} />
      </dl>

      <div className="mt-7 border-t border-border pt-6">
        <h3 className="text-sm font-semibold text-foreground">Leaderboard Positions</h3>
        <dl className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <ProgressStat label="Global Rank" value={globalBoard.data?.currentUser ? `#${globalBoard.data.currentUser.rank.toLocaleString("en-US")}` : "—"} />
          <ProgressStat label="Triathlon Rank" value={triathlonBoard.data?.currentUser ? `#${triathlonBoard.data.currentUser.rank.toLocaleString("en-US")}` : "—"} />
          <ProgressStat label="Mega Battle Rank" value={battleBoard.data?.currentUser ? `#${battleBoard.data.currentUser.rank.toLocaleString("en-US")}` : "—"} />
          <ProgressStat label="Legacy Rank" value={legacyBoard.data?.currentUser ? `#${legacyBoard.data.currentUser.rank.toLocaleString("en-US")}` : "—"} />
        </dl>
      </div>

      <div className="mt-7 border-t border-border pt-6">
        <h3 className="text-sm font-semibold text-foreground">Recent Scores</h3>
        {progress.recentScores.length > 0 ? (
          <ul className="mt-3 divide-y divide-border rounded-[var(--radius-card)] border border-border bg-surface-elevated/70">
            {progress.recentScores.map((score) => (
              <li key={score.id} className="flex items-center justify-between gap-4 p-4">
                <div className="min-w-0"><Link href={`/games/${score.gameSlug}`} className="font-semibold text-foreground hover:text-accent-purple focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">{score.gameTitle}</Link><p className="mt-1 text-xs text-foreground-muted">{formatRelativeTime(score.createdAt)}</p></div>
                <span className="shrink-0 font-semibold text-accent-purple">{score.score.toLocaleString("en-US")}</span>
              </li>
            ))}
          </ul>
        ) : <p className="mt-3 rounded-[var(--radius-card)] border border-dashed border-border p-5 text-sm text-foreground-muted">Complete a saved game run to start your score history.</p>}
      </div>
    </section>
  );
}

function ProgressStat({ label, value }: { label: string; value: string }) {
  return <div className="rounded-[var(--radius-card)] border border-border bg-surface-elevated p-4"><dt className="text-[0.65rem] font-semibold text-foreground-muted">{label}</dt><dd className="mt-2 text-lg font-semibold text-foreground">{value}</dd></div>;
}
