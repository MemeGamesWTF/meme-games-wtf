import { cache } from "react";
import type { Game } from "@/data/games";
import { buildCatalog } from "@/lib/catalog-build";
import { fetchCatalogGames } from "@/lib/legacy/games";

export type Catalog = {
  /** True when the games come from the database rather than the built-in list. */
  connected: boolean;
  games: Game[];
  trendingGames: Game[];
  newGames: Game[];
};

export const getCatalog = cache(async (): Promise<Catalog> => {
  const live = await fetchCatalogGames();

  // Stop a production build that cannot read the games, so it never gets published.
  if (live.length === 0 && process.env.NODE_ENV === "production") {
    throw new Error("No games from Supabase. Check NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.");
  }

  return buildCatalog(live);
});
