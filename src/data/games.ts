export type GameAccent = "purple" | "cyan" | "lime" | "pink";
export type GameArtStyle = "orbit" | "burst" | "stack" | "track";

export type GameEngagement = {
  views: number;
  plays: number;
  likes: number;
  comments: number;
  featuredScore?: number;
};

export type Game = {
  id: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  plays: string;
  accent: GameAccent;
  artStyle: GameArtStyle;
  badge?: "Trending" | "New" | "Live" | "Hot" | "Original" | "Challenge" | "Season" | "Mega Battle" | "Triathlon";
  rank?: number;
  creator?: string;
  isNew?: boolean;
  isOriginal?: boolean;
  isTrending?: boolean;
  releaseOrder?: number;
  engagement?: GameEngagement;
  thumbnail?: string;
  banner?: string;
  /** Present only for games loaded from the original MemeGames database. */
  legacy?: {
    id: number | string;
    name: string;
    url: string | null;
    played: number;
    hearts: number;
    laughs: number;
  };
};

const gameCatalog: Omit<Game, "description">[] = [
  {
    id: "brainrot-rush",
    slug: "brainrot-rush",
    title: "Brainrot Rush",
    category: "Endless Runner",
    plays: "",
    badge: "Trending",
    rank: 1,
    isTrending: true,
    accent: "purple",
    artStyle: "track",
  },
  {
    id: "chaos-racer",
    slug: "chaos-racer",
    title: "Chaos Racer",
    category: "Arcade Racing",
    plays: "",
    rank: 2,
    isTrending: true,
    accent: "lime",
    artStyle: "orbit",
  },
  {
    id: "meme-physics",
    slug: "meme-physics",
    title: "Meme Physics",
    category: "Physics Puzzle",
    plays: "",
    rank: 3,
    isTrending: true,
    accent: "cyan",
    artStyle: "stack",
  },
  {
    id: "viral-arena",
    slug: "viral-arena",
    title: "Viral Arena",
    category: "Party Battle",
    plays: "",
    badge: "Hot",
    isTrending: true,
    accent: "pink",
    artStyle: "burst",
  },
  {
    id: "swipe-panic",
    slug: "swipe-panic",
    title: "Swipe Panic",
    category: "Reaction",
    plays: "",
    badge: "New",
    accent: "cyan",
    artStyle: "track",
    creator: "Loop Labs",
    isNew: true,
    isTrending: true,
    releaseOrder: 5,
  },
  {
    id: "algorithm-escape",
    slug: "algorithm-escape",
    title: "Algorithm Escape",
    category: "Action Puzzle",
    plays: "",
    accent: "purple",
    artStyle: "orbit",
    isTrending: true,
  },
  {
    id: "pixel-meltdown",
    slug: "pixel-meltdown",
    title: "Pixel Meltdown",
    category: "Arcade",
    plays: "",
    accent: "lime",
    artStyle: "stack",
    creator: "Tiny Chaos",
    isTrending: true,
  },
  {
    id: "trend-hunter",
    slug: "trend-hunter",
    title: "Trend Hunter",
    category: "Speed Quest",
    plays: "",
    badge: "Challenge",
    isTrending: true,
    accent: "pink",
    artStyle: "burst",
  },
  {
    id: "meme-stack",
    slug: "meme-stack",
    title: "Meme Stack",
    category: "Stacking",
    plays: "",
    accent: "purple",
    artStyle: "stack",
  },
  {
    id: "reaction-time",
    slug: "reaction-time",
    title: "Reaction Time",
    category: "Reflex",
    plays: "",
    accent: "cyan",
    artStyle: "burst",
  },
  {
    id: "infinite-scroll",
    slug: "infinite-scroll",
    title: "Infinite Scroll",
    category: "Survival",
    plays: "",
    badge: "Original",
    accent: "lime",
    artStyle: "track",
  },
  {
    id: "internet-survivor",
    slug: "internet-survivor",
    title: "Internet Survivor",
    category: "Arena",
    plays: "",
    accent: "pink",
    artStyle: "orbit",
  },
  {
    id: "tofu-tycoon",
    slug: "tofu-tycoon",
    title: "Tofu Tycoon",
    category: "Idle Builder",
    plays: "",
    badge: "New",
    accent: "lime",
    artStyle: "stack",
    isNew: true,
    releaseOrder: 4,
  },
  {
    id: "nyan-racers",
    slug: "nyan-racers",
    title: "Nyan Racers",
    category: "Sky Racing",
    plays: "",
    badge: "New",
    accent: "pink",
    artStyle: "track",
    isNew: true,
    releaseOrder: 3,
  },
  {
    id: "scroll-escape",
    slug: "scroll-escape",
    title: "Scroll Escape",
    category: "Puzzle Runner",
    plays: "",
    badge: "New",
    accent: "cyan",
    artStyle: "orbit",
    isNew: true,
    releaseOrder: 2,
  },
  {
    id: "capy-chaos",
    slug: "capy-chaos",
    title: "Capy Chaos",
    category: "Party Arcade",
    plays: "",
    badge: "New",
    accent: "purple",
    artStyle: "burst",
    isNew: true,
    releaseOrder: 1,
  },
  {
    id: "signal-sprint",
    slug: "signal-sprint",
    title: "Signal Sprint",
    category: "Speed Runner",
    plays: "",
    badge: "Season",
    accent: "lime",
    artStyle: "track",
    isNew: true,
    releaseOrder: 6,
  },
  {
    id: "glitch-trials",
    slug: "glitch-trials",
    title: "Glitch Trials",
    category: "Season Challenge",
    plays: "",
    badge: "Season",
    accent: "pink",
    artStyle: "burst",
    releaseOrder: 14,
  },
  {
    id: "lost-frequency",
    slug: "lost-frequency",
    title: "Lost Frequency",
    category: "Signal Puzzle",
    plays: "",
    badge: "Season",
    accent: "cyan",
    artStyle: "orbit",
    releaseOrder: 15,
  },
  {
    id: "neon-escape",
    slug: "neon-escape",
    title: "Neon Escape",
    category: "Arcade Runner",
    plays: "",
    badge: "Season",
    accent: "purple",
    artStyle: "track",
    releaseOrder: 16,
  },
  {
    id: "transmission-run",
    slug: "transmission-run",
    title: "Transmission Run",
    category: "Relay Racing",
    plays: "",
    badge: "Season",
    accent: "lime",
    artStyle: "track",
    releaseOrder: 17,
  },
  {
    id: "static-panic",
    slug: "static-panic",
    title: "Static Panic",
    category: "Reflex Survival",
    plays: "",
    badge: "Season",
    accent: "pink",
    artStyle: "stack",
    releaseOrder: 18,
  },
  {
    id: "cursor-crash",
    slug: "cursor-crash",
    title: "Cursor Crash",
    category: "Reflex Arcade",
    plays: "",
    badge: "New",
    accent: "cyan",
    artStyle: "burst",
    isNew: true,
    releaseOrder: 7,
  },
  {
    id: "tab-tornado",
    slug: "tab-tornado",
    title: "Tab Tornado",
    category: "Survival",
    plays: "",
    badge: "New",
    accent: "pink",
    artStyle: "stack",
    isNew: true,
    releaseOrder: 8,
  },
  {
    id: "meme-karts",
    slug: "meme-karts",
    title: "Meme Karts",
    category: "Kart Racing",
    plays: "",
    badge: "Original",
    accent: "purple",
    artStyle: "track",
    isOriginal: true,
  },
  {
    id: "brainrot-tower",
    slug: "brainrot-tower",
    title: "Brainrot Tower",
    category: "Tower Climb",
    plays: "",
    badge: "Original",
    accent: "cyan",
    artStyle: "stack",
    isOriginal: true,
  },
  {
    id: "chaos-league",
    slug: "chaos-league",
    title: "Chaos League",
    category: "Sports Arcade",
    plays: "",
    badge: "Original",
    accent: "lime",
    artStyle: "orbit",
    isOriginal: true,
  },
  {
    id: "pixel-kingdom",
    slug: "pixel-kingdom",
    title: "Pixel Kingdom",
    category: "Strategy",
    plays: "",
    badge: "Original",
    accent: "pink",
    artStyle: "stack",
    isOriginal: true,
  },
  {
    id: "internet-defender",
    slug: "internet-defender",
    title: "Internet Defender",
    category: "Action Defense",
    plays: "",
    badge: "Original",
    accent: "cyan",
    artStyle: "burst",
    isOriginal: true,
  },
  {
    id: "meme-factory",
    slug: "meme-factory",
    title: "Meme Factory",
    category: "Creative Builder",
    plays: "",
    badge: "Original",
    accent: "purple",
    artStyle: "orbit",
    isOriginal: true,
  },
  {
    id: "ai-escape",
    slug: "ai-escape",
    title: "AI Escape",
    category: "AI Puzzle",
    plays: "",
    badge: "New",
    accent: "cyan",
    artStyle: "orbit",
    creator: "Prompt Panic",
    isNew: true,
    releaseOrder: 13,
  },
  {
    id: "feed-frenzy",
    slug: "feed-frenzy",
    title: "Feed Frenzy",
    category: "Community Chaos",
    plays: "",
    accent: "pink",
    artStyle: "burst",
    creator: "Crowd Control",
  },
  {
    id: "reaction-overload",
    slug: "reaction-overload",
    title: "Reaction Overload",
    category: "Reflex Arcade",
    plays: "",
    badge: "New",
    accent: "lime",
    artStyle: "stack",
    isNew: true,
    releaseOrder: 12,
  },
  {
    id: "gravity-meme",
    slug: "gravity-meme",
    title: "Gravity Meme",
    category: "Physics Arcade",
    plays: "",
    accent: "purple",
    artStyle: "orbit",
  },
  {
    id: "rage-tap",
    slug: "rage-tap",
    title: "Rage Tap",
    category: "Reaction Arcade",
    plays: "",
    badge: "New",
    accent: "pink",
    artStyle: "burst",
    isNew: true,
    releaseOrder: 11,
  },
];

const gameDescriptions: Partial<Record<string, string>> = {
  "brainrot-rush":
    "Outrun the feed, dodge peak nonsense, and keep your focus for as long as possible.",
  "chaos-racer":
    "Drift through unstable tracks where every corner introduces a brand-new kind of chaos.",
  "meme-physics":
    "Bend questionable physics to solve playful puzzles before everything falls apart.",
  "viral-arena":
    "Survive rapid-fire party rounds and become the last player standing in the timeline.",
  "algorithm-escape":
    "Break the loop, outsmart the algorithm, and find the exit before the feed resets.",
  "meme-karts":
    "Race colorful MemeGames circuits, master sharp shortcuts, and claim the fastest lap.",
  "ai-escape":
    "Solve shifting prompt puzzles and stay one step ahead of a very confused machine.",
  "gravity-meme":
    "Flip gravity at exactly the wrong moment and somehow turn disaster into a high score.",
};

export const games: Game[] = gameCatalog.map((game) => ({
  ...game,
  description:
    gameDescriptions[game.slug] ??
    `A fast, playful ${game.category.toLowerCase()} challenge built for quick runs, friendly competition, and one more try.`,
}));

export const triathlonGames: Game[] = [
  {
    id: "triathlon-meme-sprint",
    slug: "meme-sprint",
    title: "Meme Sprint",
    category: "Speed",
    description: "Sprint through a rapid-fire meme course and turn every clean move into Triathlon points.",
    plays: "",
    badge: "Triathlon",
    accent: "pink",
    artStyle: "track",
    creator: "MemeGames Studio",
  },
  {
    id: "triathlon-chaos-stack",
    slug: "chaos-stack",
    title: "Chaos Stack",
    category: "Skill",
    description: "Balance an increasingly impossible stack and protect your best score from total collapse.",
    plays: "",
    badge: "Triathlon",
    accent: "cyan",
    artStyle: "stack",
    creator: "MemeGames Studio",
  },
  {
    id: "triathlon-last-meme-standing",
    slug: "last-meme-standing",
    title: "Last Meme Standing",
    category: "Survival",
    description: "Survive the final arena for as long as possible and finish the three-game journey strong.",
    plays: "",
    badge: "Triathlon",
    accent: "lime",
    artStyle: "burst",
    creator: "MemeGames Studio",
  },
];

export const allGames: Game[] = [...games, ...triathlonGames];

export const trendingGames = games.filter((game) => game.isTrending).slice(0, 8);
export const newGames = games.filter((game) => game.isNew).slice(0, 8);
export const originalGames = games.filter((game) => game.isOriginal);
