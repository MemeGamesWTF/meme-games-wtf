import type { HTMLAttributes } from "react";

export function SkeletonBlock({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`skeleton-block ${className}`} aria-hidden="true" {...props} />;
}

export function RouteSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading page content">
      <SkeletonBlock className="h-6 w-40 rounded-[var(--radius-control)]" />
      <SkeletonBlock className="h-52 rounded-[var(--radius-feature)]" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <SkeletonBlock key={index} className="h-40 rounded-[var(--radius-card)]" />
        ))}
      </div>
      <span className="sr-only">Loading MemeGames…</span>
    </div>
  );
}

export function LeaderboardSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading leaderboard">
      <SkeletonBlock className="h-64 rounded-[var(--radius-panel)]" />
      <SkeletonBlock className="h-80 rounded-[var(--radius-panel)]" />
      <span className="sr-only">Loading leaderboard data…</span>
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <section className="premium-panel mx-auto max-w-3xl rounded-[var(--radius-feature)] p-6 sm:p-8" role="status" aria-label="Loading account">
      <SkeletonBlock className="h-5 w-32 rounded-[var(--radius-control)]" />
      <SkeletonBlock className="mt-6 h-12 w-3/4 rounded-[var(--radius-control)]" />
      <div className="mt-7 grid grid-cols-3 gap-3">
        {Array.from({ length: 3 }, (_, index) => <SkeletonBlock key={index} className="h-20 rounded-[var(--radius-card)]" />)}
      </div>
      <span className="sr-only">Loading player account…</span>
    </section>
  );
}
