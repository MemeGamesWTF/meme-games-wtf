import type { Game, GameAccent, GameArtStyle } from "@/data/games";
import { createClient } from "@supabase/supabase-js";
import { getSupabasePublicConfig } from "@/lib/supabase/config";

export type LegacyGameRow = {
  id: number | string;
  slug?: string | null;
  thumbnail_url?: string | null;
  name: string;
  url: string | null;
  type: string | null;
  description: string | null;
  banner?: string | null;
  featuring: boolean | null;
  played: number | null;
  heart: number | null;
  laugh: number | null;
  created_at: string;
};

const accents: GameAccent[] = ["purple", "cyan", "lime", "pink"];
const artStyles: GameArtStyle[] = ["orbit", "burst", "stack", "track"];

function slugify(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function formatPlays(value: number) {
  return `${new Intl.NumberFormat("en", { notation: "compact" }).format(value)} plays`;
}

export function toCatalogGames(rows: LegacyGameRow[]): Game[] {
  const newestFirst = [...rows].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
  const newest = new Set(newestFirst.slice(0, 8).map((row) => row.id));
  const mostPlayed = new Set(
    [...rows].sort((a, b) => (b.played ?? 0) - (a.played ?? 0)).slice(0, 8).map((row) => row.id),
  );
  const usedSlugs = new Set<string>();

  // Featured games first, then newest, as on the original home page.
  return [...newestFirst]
    .sort((a, b) => Number(Boolean(b.featuring)) - Number(Boolean(a.featuring)))
    .map((row, index) => {
      let slug = row.slug || slugify(row.name) || `game-${row.id}`;
      if (usedSlugs.has(slug)) slug = `${slug}-${row.id}`;
      usedSlugs.add(slug);

      // Old rows may use http for our own game hosts, which all serve https.
      const url = row.url?.trim().replace(/^http:\/\/(?=[\w-]+\.memegames\.wtf)/i, "https://") || null;
      const category = row.type ? row.type.charAt(0).toUpperCase() + row.type.slice(1) : "Meme Game";

      return {
        id: slug,
        slug,
        title: row.name,
        category,
        description: row.description ?? "",
        plays: formatPlays(row.played ?? 0),
        accent: accents[index % accents.length],
        artStyle: artStyles[index % artStyles.length],
        badge: row.featuring ? "Hot" : undefined,
        isNew: newest.has(row.id),
        isTrending: mostPlayed.has(row.id),
        releaseOrder: Date.parse(row.created_at),
        thumbnail: row.thumbnail_url?.startsWith("https://")
          ? row.thumbnail_url
          : url
            ? `${url.replace(/\/+$/, "")}/thumbnail2.webp`
            : undefined,
        // Only full web addresses; the column is optional.
        banner: row.banner?.startsWith("https://") ? row.banner : undefined,
        legacy: {
          id: row.id,
          name: row.name,
          url,
          played: row.played ?? 0,
          hearts: row.heart ?? 0,
          laughs: row.laugh ?? 0,
        },
      };
    });
}

/** Games published in the MemeGames Supabase project (the `games` table). */
export async function fetchCatalogGames(): Promise<Game[]> {
  const config = getSupabasePublicConfig();
  if (!config) return [];

  const client = createClient(config.url, config.publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });

  // Row Level Security already limits this to active, published games.
  // Only playable games: the project also holds competition-only entries without a play link.
  const { data, error } = await client
    .from("games")
    .select("id, slug, title, category, description, thumbnail_url, play_url, banner_url, is_featured, legacy_plays, legacy_hearts, legacy_laughs, created_at")
    .not("play_url", "is", null)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Unable to load games:", error.message);
    return [];
  }

  return toCatalogGames(
    (data ?? []).map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.title,
      url: row.play_url ?? null,
      type: row.category,
      description: row.description,
      thumbnail_url: row.thumbnail_url,
      banner: row.banner_url,
      featuring: row.is_featured ?? false,
      played: row.legacy_plays ?? 0,
      heart: row.legacy_hearts ?? 0,
      laugh: row.legacy_laughs ?? 0,
      created_at: row.created_at,
    })),
  );
}
