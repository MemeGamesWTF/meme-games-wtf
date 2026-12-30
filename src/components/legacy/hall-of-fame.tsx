"use client";

import Link from "next/link";
import { useState } from "react";
import { useCatalog } from "@/components/games/catalog-provider";
import { GameArt } from "@/components/games/game-card";
import { Button, ButtonLink } from "@/components/ui/button";

const pageSize = 17;
const compact = new Intl.NumberFormat("en", { notation: "compact" });
// Gold, silver, bronze.
const medals = ["#ffc93c", "#c8d3e6", "#ff9a3d"];

export function HallOfFame() {
  const { games, connected } = useCatalog();
  const [visible, setVisible] = useState(pageSize);

  // The all-time order comes from the real play counts in the database.
  const ranked = connected
    ? games.filter((game) => (game.legacy?.played ?? 0) > 0).sort((a, b) => (b.legacy?.played ?? 0) - (a.legacy?.played ?? 0))
    : [];
  const podium = ranked.slice(0, 3);
  const rest = ranked.slice(3, 3 + visible);
  const totalPlays = ranked.reduce((sum, game) => sum + (game.legacy?.played ?? 0), 0);

  return (
    <div className="space-y-6">
      <header className="relative overflow-hidden rounded-[var(--radius-feature)] border border-[#ffc93c]/35 bg-[linear-gradient(135deg,#3a1670,#16033e_65%)] p-5 text-white sm:p-8">
        <p className="type-label text-[#ffc93c]">All-time hall of fame</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">$WTF Legacy</h1>
        <p className="mt-2 max-w-md text-sm leading-6 text-[#cdbef7]">The games that built MemeGames, ranked by how many times they have been played.</p>
        {ranked.length > 0 ? <p className="mt-3 text-sm font-semibold tabular-nums">{compact.format(totalPlays)} plays across {ranked.length} games</p> : null}
        <ButtonLink href="/arcade" size="sm" className="mt-4">Browse all games</ButtonLink>
      </header>

      {ranked.length === 0 ? (
        <p className="premium-panel rounded-[var(--radius-panel)] p-8 text-center text-foreground-muted" role="status">The all-time ranking is not available right now.</p>
      ) : (
        <>
          <ol aria-label="Top three games" className="grid gap-3 sm:grid-cols-3">
            {podium.map((game, position) => (
              <li key={game.id}>
                <Link href={`/games/${game.slug}`} className="block h-full overflow-hidden rounded-[var(--radius-card)] border-2 bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" style={{ borderColor: medals[position] }}>
                  <GameArt game={game} className="aspect-[16/10]" />
                  <span className="flex items-center gap-3 p-3">
                    <span className="text-3xl font-semibold tabular-nums" style={{ color: medals[position] }}>{position + 1}</span>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-foreground">{game.title}</span>
                      <span className="block text-xs font-semibold text-foreground-muted">{game.plays}</span>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>

          <ol start={4} aria-label="All-time ranking" className="premium-panel divide-y divide-border rounded-[var(--radius-panel)] px-3">
            {rest.map((game, position) => (
              <li key={game.id}>
                <Link href={`/games/${game.slug}`} className="flex items-center gap-3 py-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                  <span className="w-8 shrink-0 text-right text-sm font-semibold tabular-nums text-foreground-muted">{position + 4}</span>
                  <GameArt game={game} label={game.title.slice(0, 1)} className="size-12 shrink-0 rounded-lg" />
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">{game.title}</span>
                  <span className="shrink-0 text-xs font-semibold tabular-nums text-foreground-muted">{game.plays}</span>
                </Link>
              </li>
            ))}
          </ol>

          {ranked.length > 3 + visible ? (
            <div className="text-center">
              <Button variant="outline" onClick={() => setVisible((value) => value + 20)}>Show more</Button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
