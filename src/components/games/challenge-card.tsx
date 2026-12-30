import type { ReactNode } from "react";
import { AppIcon, type AppIconName } from "@/components/ui/app-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Challenge } from "@/data/challenges";
import type { GameAccent } from "@/data/games";

type ChallengeCardProps = {
  challenge: Challenge;
  action?: ReactNode;
};

const accentStyles: Record<
  GameAccent,
  { background: string; border: string; glow: string; solid: string }
> = {
  purple: {
    background: "from-[#7a2ee8]/60 via-[#3a1e69] to-surface",
    border: "border-accent-purple/30",
    glow: "bg-accent-purple/15",
    solid: "bg-accent-purple",
  },
  cyan: {
    background: "from-[#0ea5c6]/45 via-[#17385b] to-surface",
    border: "border-accent-cyan/30",
    glow: "bg-accent-cyan/15",
    solid: "bg-accent-cyan",
  },
  lime: {
    background: "from-[#78c934]/45 via-[#184d45] to-surface",
    border: "border-accent-lime/30",
    glow: "bg-accent-lime/15",
    solid: "bg-accent-lime",
  },
  pink: {
    background: "from-[#ed3f9e]/50 via-[#67245f] to-surface",
    border: "border-accent-pink/30",
    glow: "bg-accent-pink/15",
    solid: "bg-accent-pink",
  },
};

const challengeSymbols: Record<string, AppIconName> = {
  "speed-run-showdown": "bolt",
  "meme-brawl": "swords",
  "parkour-masters": "trophy",
};

export function ChallengeCard({ action, challenge }: ChallengeCardProps) {
  const accent = accentStyles[challenge.accent];

  return (
    <article
      className={`challenge-event-card interactive-card group relative min-h-80 overflow-hidden rounded-[var(--radius-card)] border bg-gradient-to-br p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_18px_35px_rgba(3,6,15,0.25)] focus-within:-translate-y-0.5 motion-reduce:transform-none ${accent.background} ${accent.border}`}
    >
      <div
        className={`absolute -right-12 -top-12 size-40 rounded-full blur-3xl ${accent.glow}`}
        aria-hidden="true"
      />
      <div
        className={`interactive-card-art absolute right-5 top-20 flex size-24 rotate-6 items-center justify-center rounded-3xl border bg-black/15 text-white shadow-2xl backdrop-blur-sm transition-transform duration-[var(--motion-standard)] [transition-timing-function:var(--ease-premium)] motion-reduce:transition-none ${accent.border}`}
        aria-hidden="true"
      >
        <AppIcon name={challengeSymbols[challenge.id] ?? "bolt"} size={48} strokeWidth={1.5} />
      </div>

      <div className="relative flex h-full flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant={challenge.accent}>{challenge.status}</Badge>
          <span className="rounded-full border border-white/15 bg-background/55 px-3 py-1 text-xs font-semibold text-foreground shadow-sm backdrop-blur-sm">
            {challenge.reward}
          </span>
        </div>

        <h3 className="mt-8 max-w-[15rem] text-2xl font-semibold leading-tight tracking-tight text-foreground">
          {challenge.title}
        </h3>
        <p className="mt-3 max-w-sm text-sm leading-6 text-foreground-muted">
          {challenge.description}
        </p>

        {challenge.timeRemaining || challenge.players ? (
        <dl className="mt-7 grid grid-cols-2 gap-4 border-t border-border pt-4">
          <div>
            <dt className="text-xs font-semibold text-foreground-muted">
              Time left
            </dt>
            <dd className="mt-1 font-semibold text-foreground">
              {challenge.timeRemaining}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-foreground-muted">
              Players
            </dt>
            <dd className="mt-1 flex items-center gap-2 font-semibold text-foreground">
              <span
                className={`size-1.5 rounded-full ${accent.solid}`}
                aria-hidden="true"
              />
              {challenge.players}
            </dd>
          </div>
        </dl>
        ) : null}

        <div className="mt-auto pt-6">
          {action ?? (
            <Button
              variant="primary"
              className="w-full"
              aria-label={`Join ${challenge.title}, coming soon`}
            >
              Join Challenge
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
