"use client";

import { LockIcon } from "@/components/ui/lock-icon";
import { AccountButton } from "@/components/auth/account-button";
import type { RunResult } from "@/components/games/use-game-progression";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";

type RunResultPanelProps = {
  result: RunResult;
  error: string;
  submitting: boolean;
  onPlayAgain: () => void;
  onRetry: () => void;
  onShare: () => void;
  allowReplay?: boolean;
  returnHref?: string;
};

function formatScore(value: number) {
  return value.toLocaleString("en-US");
}

export function RunResultPanel({ result, error, submitting, onPlayAgain, onRetry, onShare, allowReplay = true, returnHref }: RunResultPanelProps) {
  const submission = result.submission;
  const isFlagged = result.reviewStatus === "flagged";
  const isRejected = result.reviewStatus === "rejected";
  const resultTitle = isFlagged ? "Score Under Review" : isRejected ? "Score Couldn't Be Verified" : "Run Complete";

  return (
    <section className="premium-panel relative overflow-hidden rounded-[var(--radius-feature)] border-primary/35 p-5 sm:p-7" aria-labelledby="run-result-title" aria-live="polite">
      <div className="hero-art-grid absolute inset-0 opacity-25" aria-hidden="true" />
      <div className="absolute -right-16 -top-20 size-56 rounded-full bg-primary/20 blur-3xl" aria-hidden="true" />
      <div className="relative">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={isFlagged || isRejected ? "pink" : submission?.isPersonalBest ? "lime" : "purple"}>{isFlagged ? "Under review" : isRejected ? "Not verified" : "Run complete"}</Badge>
          {submission?.isPersonalBest ? <Badge variant="cyan">New personal best</Badge> : null}
          {!result.saved && !isFlagged && !isRejected ? <Badge variant="pink">Local score only</Badge> : null}
        </div>
        <h2 id="run-result-title" className="mt-4 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">{resultTitle}</h2>
        {isFlagged ? <p className="mt-2 text-sm font-semibold text-foreground-muted">This run won&apos;t affect leaderboards until verified.</p> : null}

        <dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <ResultStat label="Score" value={formatScore(result.score)} />
          <ResultStat label="Personal Best" value={submission ? formatScore(submission.personalBest) : "Not saved"} />
          <ResultStat label="XP Earned" value={submission ? `+${formatScore(submission.xpEarned)} XP` : "—"} />
          <ResultStat label="MemeRank" value={submission?.memeRank ?? "Sign in to rank"} />
        </dl>

        {result.requiresSignIn ? (
          <div className="mt-5 rounded-[var(--radius-card)] border border-primary/30 bg-primary/8 p-4 sm:flex sm:items-center sm:justify-between sm:gap-4">
            <p className="text-sm font-semibold text-foreground">Sign in to save your score &amp; climb the ranks.</p>
            <div className="mt-3 sm:mt-0"><AccountButton buttonVariant="primary" buttonClassName="max-w-none" /></div>
          </div>
        ) : null}

        {error ? (
          <div className="mt-5 rounded-[var(--radius-card)] border border-accent-pink/30 bg-accent-pink/5 p-4 sm:flex sm:items-center sm:justify-between sm:gap-4" role="status">
            <p className="text-sm font-semibold text-accent-pink">{error}</p>
            {!isRejected ? <Button variant="outline" size="sm" className="mt-3 sm:mt-0" onClick={onRetry} disabled={submitting}>{submitting ? "Saving..." : "Retry Save"}</Button> : null}
          </div>
        ) : null}

        <div className="mt-6 grid gap-2 sm:flex sm:flex-wrap">
          {allowReplay ? <Button onClick={onPlayAgain}>Play Again</Button> : null}
          {returnHref ? <ButtonLink href={returnHref}>Return To Triathlon</ButtonLink> : null}
          <Button variant="outline" onClick={onShare}>Share Score</Button>
          <span aria-disabled="true" title="Coming soon" className="nav-locked inline-flex min-h-11 items-center gap-2 px-4 text-sm font-semibold text-foreground-muted">View Leaderboard <LockIcon /></span>
        </div>
      </div>
    </section>
  );
}

function ResultStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-border bg-surface/75 p-4">
      <dt className="text-[0.65rem] font-semibold text-foreground-muted">{label}</dt>
      <dd className="mt-2 text-lg font-semibold text-foreground sm:text-xl">{value}</dd>
    </div>
  );
}
