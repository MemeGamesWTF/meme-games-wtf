import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import type { GameAccent } from "@/data/games";

export type TrendStatus =
  | "WATCHING"
  | "RISING"
  | "GAME LIVE"
  | "IN PRODUCTION"
  | "COMMUNITY VOTE";

export type Trend = {
  id: string;
  title: string;
  context: string;
  source: string;
  velocity: string;
  votes: number;
  status: TrendStatus;
  accent: GameAccent;
  relatedGame?: {
    title: string;
    slug: string;
  };
};

type TrendCardProps = {
  trend: Trend;
  voted: boolean;
  onVote: (trendId: string) => void;
};

const accentStyles: Record<
  GameAccent,
  { line: string; glow: string; text: string; badge: "purple" | "cyan" | "lime" | "pink" }
> = {
  purple: {
    line: "from-accent-purple via-primary to-transparent",
    glow: "bg-accent-purple/15",
    text: "text-accent-purple",
    badge: "purple",
  },
  cyan: {
    line: "from-accent-cyan via-accent-cyan/70 to-transparent",
    glow: "bg-accent-cyan/15",
    text: "text-accent-cyan",
    badge: "cyan",
  },
  lime: {
    line: "from-accent-lime via-accent-lime/70 to-transparent",
    glow: "bg-accent-lime/15",
    text: "text-accent-lime",
    badge: "lime",
  },
  pink: {
    line: "from-accent-pink via-accent-pink/70 to-transparent",
    glow: "bg-accent-pink/15",
    text: "text-accent-pink",
    badge: "pink",
  },
};

const statusSymbols: Record<TrendStatus, string> = {
  WATCHING: "◉",
  RISING: "↗",
  "GAME LIVE": "●",
  "IN PRODUCTION": "◆",
  "COMMUNITY VOTE": "✓",
};

export function TrendCard({ trend, voted, onVote }: TrendCardProps) {
  const accent = accentStyles[trend.accent];

  return (
    <article className="premium-panel group relative flex h-full min-h-72 flex-col overflow-hidden rounded-[var(--radius-card)] p-5 transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:border-primary/35 hover:shadow-[0_20px_42px_rgba(3,6,15,0.3),0_0_24px_rgba(139,61,255,0.08)] motion-reduce:transform-none motion-reduce:transition-none">
      <div
        className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${accent.line}`}
        aria-hidden="true"
      />
      <div
        className={`absolute -right-12 -top-12 size-36 rounded-full blur-3xl ${accent.glow}`}
        aria-hidden="true"
      />

      <div className="relative flex items-start justify-between gap-3">
        <span className="type-label text-foreground-muted">
          {trend.source}
        </span>
        <Badge variant={accent.badge} className="shrink-0 text-[0.65rem]">
          <span className="mr-1.5" aria-hidden="true">{statusSymbols[trend.status]}</span>
          {trend.status}
        </Badge>
      </div>

      <div className="relative mt-6 flex-1">
        <h3 className="text-2xl font-semibold leading-tight tracking-[-0.025em] text-foreground">
          {trend.title}
        </h3>
        <p className="mt-2 text-sm leading-6 text-foreground-muted">
          {trend.context}
        </p>
      </div>

      <dl className="relative mt-6 grid grid-cols-2 gap-3 border-t border-border pt-4">
        <div>
          <dt className="text-[0.65rem] font-semibold text-foreground-muted">
            Trend velocity
          </dt>
          <dd className={`mt-1 text-xl font-semibold ${accent.text}`}>
            {trend.velocity}
          </dd>
        </div>
        <div>
          <dt className="text-[0.65rem] font-semibold text-foreground-muted">
            Community votes
          </dt>
          <dd className="mt-1 text-xl font-semibold text-foreground">
            {(trend.votes + (voted ? 1 : 0)).toLocaleString("en-US")}
          </dd>
        </div>
      </dl>

      <div className="relative mt-5">
        {trend.relatedGame ? (
          <ButtonLink
            href={`/games/${trend.relatedGame.slug}`}
            size="md"
            className="w-full"
            aria-label={`Play ${trend.relatedGame.title}`}
          >
            Play Now
          </ButtonLink>
        ) : (
          <Button
            variant={voted ? "secondary" : "primary"}
            size="md"
            className="w-full"
            onClick={() => onVote(trend.id)}
            disabled={voted}
            aria-pressed={voted}
          >
            {voted ? "Voted" : "Make this a game"}
          </Button>
        )}
      </div>
    </article>
  );
}
