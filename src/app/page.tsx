"use client";

import { useCatalog } from "@/components/games/catalog-provider";
import { GameCard } from "@/components/games/game-card";
import { FinalCta } from "@/components/home/final-cta";
import { HeroSlider } from "@/components/home/hero-slider";
import { StatsStrip } from "@/components/home/stats-strip";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Game } from "@/data/games";

function GameRow({ id, title, games, href }: { id: string; title: string; games: Game[]; href: string }) {
  return (
    <section id={id} aria-label={title} className="scroll-mt-28">
      <div className="flex items-center justify-between gap-3">
        <SectionHeading title={title} />
        <ButtonLink href={href} variant="ghost" size="sm" className="text-foreground-muted" aria-label={`View all ${title}`}>View all</ButtonLink>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
        {games.map((game) => <GameCard key={game.id} game={game} href={`/games/${game.slug}`} />)}
      </div>
    </section>
  );
}

export default function Home() {
  const { connected, games, trendingGames, newGames } = useCatalog();
  // The catalog lists featured games first.
  const featured = games.filter((game) => game.legacy?.url).slice(0, 5);

  return (
    <div className="space-y-6">
      <h1 className="sr-only">MemeGames.wtf — Play the Internet</h1>
      <HeroSlider games={featured} />
      {connected && games.length > 0 ? <StatsStrip games={games} /> : null}

      {!connected ? (
        <GameRow id="games" title="🎮 All Games" games={games} href="/arcade" />
      ) : games.length > 0 ? (
        <>
          <GameRow id="trending" title="🔥 Trending Games" games={trendingGames.slice(0, 4)} href="/arcade?category=trending" />
          <GameRow id="new-drops" title="✨ New Games" games={newGames.slice(0, 4)} href="/arcade?category=new" />
        </>
      ) : (
        <p className="premium-panel rounded-[var(--radius-panel)] p-8 text-center text-foreground-muted" role="status">No games are available right now.</p>
      )}

      <FinalCta />
    </div>
  );
}
