"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GameCard } from "@/components/games/game-card";
import { useCatalog } from "@/components/games/catalog-provider";
import { Button } from "@/components/ui/button";
import type { Game } from "@/data/games";

export type ArcadeExperience = "arcade" | "legacy";

type ArcadeBrowserProps = {
  experience?: ArcadeExperience;
  initialCategory?: string;
};

type SortOption = "featured" | "newest" | "most-played" | "a-z";

const pageSize = 12;

function sortGames(games: Game[], sort: SortOption) {
  if (sort === "featured") return games;

  return [...games].sort((first, second) => {
    if (sort === "a-z") return first.title.localeCompare(second.title);
    if (sort === "newest") return (second.releaseOrder ?? 0) - (first.releaseOrder ?? 0);
    return (second.legacy?.played ?? 0) - (first.legacy?.played ?? 0);
  });
}

export function ArcadeBrowser({ experience = "arcade", initialCategory }: ArcadeBrowserProps) {
  const router = useRouter();
  const { games, connected } = useCatalog();
  const types = [...new Set(games.map((game) => game.category))].filter((type) => type !== "Meme Game").sort();
  const filters = [
    { label: "All", value: "all" },
    ...(connected ? [{ label: "Trending", value: "trending" }, { label: "New", value: "new" }] : []),
    ...types.map((type) => ({ label: type, value: type.toLowerCase() })),
  ];
  const requested = initialCategory === "new-drops" ? "new" : initialCategory?.toLowerCase();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(filters.some((filter) => filter.value === requested) ? requested! : "all");
  const [sort, setSort] = useState<SortOption>("featured");
  const [visible, setVisible] = useState(pageSize);

  const query = search.trim().toLowerCase();
  const matches = sortGames(
    games.filter((game) => {
      const inCategory = category === "all"
        || (category === "trending" && game.isTrending)
        || (category === "new" && game.isNew)
        || game.category.toLowerCase() === category;
      return inCategory && (!query || game.title.toLowerCase().includes(query));
    }),
    sort,
  );

  function playRandomGame() {
    const game = games[Math.floor(Math.random() * games.length)];
    if (game) router.push(`/games/${game.slug}`);
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="type-page-heading text-foreground">{experience === "legacy" ? "$WTF Legacy" : "Arcade"}</h1>
          <p className="mt-1 text-sm font-semibold text-foreground-muted">{games.length} games</p>
        </div>
        <Button onClick={playRandomGame} disabled={games.length === 0}>Play something random</Button>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          aria-label="Search games"
          placeholder="Search games..."
          value={search}
          onChange={(event) => { setSearch(event.target.value); setVisible(pageSize); }}
          className="interactive-field h-11 min-w-0 flex-1 rounded-[var(--radius-control)] border border-border-strong bg-surface-elevated px-4 text-base text-foreground outline-none placeholder:text-foreground-muted"
        />
        {connected ? (
          <select
            aria-label="Sort games"
            value={sort}
            onChange={(event) => { setSort(event.target.value as SortOption); setVisible(pageSize); }}
            className="interactive-field h-11 rounded-[var(--radius-control)] border border-border-strong bg-surface-elevated px-3 font-semibold text-foreground outline-none"
          >
            <option value="featured">Featured first</option>
            <option value="newest">Newest</option>
            <option value="most-played">Most played</option>
            <option value="a-z">A–Z</option>
          </select>
        ) : null}
      </div>

      {filters.length > 1 ? (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {filters.map((filter) => (
            <Button
              key={filter.value}
              size="sm"
              variant={category === filter.value ? "primary" : "outline"}
              aria-pressed={category === filter.value}
              onClick={() => { setCategory(filter.value); setVisible(pageSize); }}
            >
              {filter.label}
            </Button>
          ))}
        </div>
      ) : null}

      <div id="arcade-results" className="scroll-mt-28">
        {matches.length === 0 ? (
          <p className="premium-panel rounded-[var(--radius-panel)] p-8 text-center text-foreground-muted" role="status">No games found.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-4">
            {matches.slice(0, visible).map((game) => (
              <GameCard key={game.id} game={game} href={`/games/${game.slug}`} />
            ))}
          </div>
        )}
        {matches.length > visible ? (
          <div className="mt-5 text-center">
            <Button variant="outline" onClick={() => setVisible((value) => value + pageSize)}>Show more</Button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
