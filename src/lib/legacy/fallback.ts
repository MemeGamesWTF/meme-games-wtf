import { toCatalogGames, type LegacyGameRow } from "@/lib/legacy/games";

// The real MemeGames titles, shown until the database keys are set.
// Taken from the original site. No play or reaction counts: those only come from the database.
const titles: [name: string, url: string][] = [
  ["Tyson Tap Tap Butt", "https://tysonbutt.memegames.wtf/"],
  ["Elon Game", "https://elon.memegames.wtf/"],
  ["Doge Game", "https://doge.memegames.wtf/"],
  ["Whack a Martian", "https://whackamartian.memegames.wtf/"],
  ["Let Me Tell You Something", "https://letmetellyousomething.memegames.wtf/"],
  ["Banana", "https://banana.memegames.wtf/"],
  ["Tap Tap America", "http://game.taptapamerica.xyz/"],
];

const rows: LegacyGameRow[] = titles.map(([name, url], index) => ({
  id: index + 1,
  name,
  url,
  type: null,
  description: null,
  featuring: false,
  played: null,
  heart: null,
  laugh: null,
  created_at: new Date(Date.UTC(2024, 0, titles.length - index)).toISOString(),
}));

export const fallbackGames = toCatalogGames(rows).map((game) => ({
  ...game,
  plays: "",
  isNew: false,
  isTrending: false,
}));
