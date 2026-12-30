"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  GameCard,
  type GameCardVariant,
} from "@/components/games/game-card";
import { Button, ButtonLink } from "@/components/ui/button";
import { AppIcon } from "@/components/ui/app-icon";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Game } from "@/data/games";

type GameSliderProps = {
  title: string;
  description?: string;
  games: Game[];
  ctaLabel?: string;
  ctaHref?: string;
  cardVariant?: GameCardVariant;
  linkGames?: boolean;
  renderGameAction?: (game: Game) => React.ReactNode;
};

export function GameSlider({
  title,
  description,
  games,
  ctaLabel,
  ctaHref,
  cardVariant = "default",
  linkGames = true,
  renderGameAction,
}: GameSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollControls = useCallback(() => {
    const track = trackRef.current;

    if (!track) {
      return;
    }

    const maximumScroll = track.scrollWidth - track.clientWidth;
    setCanScrollLeft(track.scrollLeft > 2);
    setCanScrollRight(maximumScroll > 2 && track.scrollLeft < maximumScroll - 2);
  }, []);

  useEffect(() => {
    const track = trackRef.current;

    if (!track) {
      return;
    }

    const frame = window.requestAnimationFrame(updateScrollControls);
    const resizeObserver = new ResizeObserver(updateScrollControls);
    resizeObserver.observe(track);

    return () => {
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
    };
  }, [games, updateScrollControls]);

  function scroll(direction: -1 | 1) {
    const track = trackRef.current;

    if (!track) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    track.scrollBy({
      left: direction * Math.max(track.clientWidth * 0.78, 240),
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }

  return (
    <section aria-label={title} className="min-w-0">
      <div className="flex items-end justify-between gap-4">
        <SectionHeading title={title} description={description} />

        <div className="hidden shrink-0 items-center gap-2 sm:flex">
          {ctaLabel && ctaHref ? (
            <ButtonLink
              href={ctaHref}
              variant="ghost"
              size="sm"
              className="text-foreground-muted"
              aria-label={ctaLabel}
            >
              {ctaLabel}
            </ButtonLink>
          ) : null}

          <Button
            variant="outline"
            size="sm"
            className="size-9 px-0"
            onClick={() => scroll(-1)}
            disabled={!canScrollLeft}
            aria-label={`Scroll ${title} left`}
          >
            <AppIcon name="chevron-left" size={18} />
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="size-9 px-0"
            onClick={() => scroll(1)}
            disabled={!canScrollRight}
            aria-label={`Scroll ${title} right`}
          >
            <AppIcon name="chevron-right" size={18} />
          </Button>
        </div>
      </div>

      <div
        ref={trackRef}
        tabIndex={0}
        onScroll={updateScrollControls}
        aria-label={`${title} games`}
        className="mt-5 flex touch-pan-x snap-x snap-proximity scroll-px-1 scroll-smooth gap-4 overflow-x-auto overscroll-x-contain pb-4 motion-reduce:scroll-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        {games.map((game) => (
          <div
            key={game.id}
            className="w-[82%] shrink-0 snap-start sm:w-60"
          >
            <GameCard
              game={game}
              variant={cardVariant}
              href={linkGames ? `/games/${game.slug}` : undefined}
              action={renderGameAction?.(game)}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
