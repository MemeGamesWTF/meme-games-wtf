import Link from "next/link";
import type { ReactNode } from "react";
import { GamePlayMetric } from "@/components/games/game-stats-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Game, GameAccent } from "@/data/games";

export type GameCardVariant = "default" | "original" | "featured";

type GameCardProps = {
  game: Game;
  variant?: GameCardVariant;
  href?: string;
  archiveBadge?: "Legacy" | "Classic";
  action?: ReactNode;
};

const artBackgrounds: Record<GameAccent, string> = {
  purple: "from-[#8b3dff] to-[#28124f]",
  cyan: "from-[#0891d1] to-[#102754]",
  lime: "from-[#14935f] to-[#0d2f36]",
  pink: "from-[#d63a7f] to-[#3d1250]",
};

export function GameArt({ game, className = "", label = game.title, wide = false }: { game: Game; className?: string; label?: string; wide?: boolean }) {
  // Layered backgrounds: the thumbnail stays visible if the banner fails to load.
  const images = [wide ? game.banner : undefined, game.thumbnail].filter(Boolean) as string[];
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br ${artBackgrounds[game.accent]} ${className}`}>
      {/* Shown when a game has no thumbnail, or its host does not serve one. */}
      <span className="absolute inset-0 grid place-items-center px-3 text-center text-lg font-semibold leading-tight text-white">
        {label}
      </span>
      {images.length > 0 ? (
        // A background image shows nothing when it fails, so the title stays readable.
        // Thumbnails live on each game's own host, so next/image is not used.
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center transition-transform duration-300 ] motion-reduce:transform-none"
          style={{ backgroundImage: images.map((image) => `url("${encodeURI(image)}")`).join(", ") }}
        />
      ) : null}
    </div>
  );
}

export function GameCard({ action, archiveBadge, game, href }: GameCardProps) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface transition-colors focus-within:border-primary hover:border-primary/70">
      <div className="relative">
        <GameArt game={game} className="aspect-[16/10]" />
        <div className="absolute left-2 top-2 flex gap-1.5">
          {archiveBadge ? <Badge variant="purple" className="bg-background/85 text-xs">{archiveBadge}</Badge> : null}
          {game.badge ? <Badge variant={game.accent} className="bg-background/85 text-xs">{game.badge}</Badge> : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-foreground sm:text-base">
          {href && !action ? (
            // The stretched link makes the whole card clickable.
            <Link href={href} className="after:absolute after:inset-0 focus-visible:outline-none">{game.title}</Link>
          ) : game.title}
        </h3>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-foreground-muted">
          {game.category !== "Meme Game" ? <Badge variant={game.accent} className="px-2 py-0.5 text-[0.65rem]">{game.category}</Badge> : <span />}
          <span><GamePlayMetric slug={game.slug} fallback={game.plays} base={game.legacy?.played} /></span>
        </div>
        {action ?? (href ? null : <Button size="sm" aria-label={`Play ${game.title}, coming soon`}>Play</Button>)}
      </div>
    </article>
  );
}
