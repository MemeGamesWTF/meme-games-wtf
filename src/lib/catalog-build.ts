import type { Game } from "@/data/games";
import type { Catalog } from "@/lib/catalog";
import { fallbackGames } from "@/lib/legacy/fallback";

export function buildCatalog(live: Game[]): Catalog {
  // No database keys, or nothing published yet: show the real built-in games.
  if (live.length === 0) {
    return { connected: false, games: fallbackGames, trendingGames: [], newGames: [] };
  }

  return {
    connected: true,
    games: live,
    trendingGames: live
      .filter((game) => game.isTrending)
      .sort((a, b) => (b.legacy?.played ?? 0) - (a.legacy?.played ?? 0)),
    newGames: live
      .filter((game) => game.isNew)
      .sort((a, b) => (b.releaseOrder ?? 0) - (a.releaseOrder ?? 0)),
  };
}
