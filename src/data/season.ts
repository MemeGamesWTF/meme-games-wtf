import type { Challenge } from "@/data/challenges";
import { games } from "@/data/games";

export type SeasonMission = {
  id: string;
  title: string;
  progress: string;
  value: number;
  maximum: number;
  reward: string;
  status: "In progress" | "Complete";
};

export type SeasonLeaderboardEntry = {
  rank: number;
  player: string;
  level: number;
  xp: string;
  change: number;
};

export const seasonMissions: SeasonMission[] = [
  { id: "play-five", title: "Play 5 season games", progress: "3 / 5", value: 3, maximum: 5, reward: "+750 XP", status: "In progress" },
  { id: "personal-best", title: "Beat your personal best", progress: "Complete", value: 1, maximum: 1, reward: "Signal Badge", status: "Complete" },
  { id: "win-two", title: "Win 2 challenges", progress: "1 / 2", value: 1, maximum: 2, reward: "+1,200 XP", status: "In progress" },
  { id: "earn-xp", title: "Earn 5,000 XP", progress: "3,200 / 5,000", value: 3200, maximum: 5000, reward: "+300 Season Points", status: "In progress" },
];

export const seasonGames = games.filter((game) =>
  ["signal-sprint", "glitch-trials", "lost-frequency", "neon-escape", "transmission-run", "static-panic"].includes(game.slug),
);

export const seasonChallenges: Challenge[] = [
  { id: "signal-speedrun", title: "Signal Speedrun", description: "Race through the broken broadcast before the signal resets.", timeRemaining: "3H 18M", players: "3.1K active", reward: "2,500 XP", status: "Live", accent: "cyan" },
  { id: "glitch-master", title: "Glitch Master", description: "Chain flawless runs across three corrupted season games.", timeRemaining: "1D 06H", players: "1.8K active", reward: "Glitch Badge", status: "New", accent: "pink" },
  { id: "last-transmission", title: "Last Transmission", description: "Push the community relay farther before the weekly cutoff.", timeRemaining: "6H 42M", players: "2.4K active", reward: "500 Season Points", status: "Ending Soon", accent: "purple" },
];

export const seasonLeaders: SeasonLeaderboardEntry[] = [
  { rank: 1, player: "@SignalGhost", level: 28, xp: "84,920", change: 2 },
  { rank: 2, player: "@GlitchKid", level: 27, xp: "81,440", change: -1 },
  { rank: 3, player: "@NeonNoodle", level: 26, xp: "78,105", change: 1 },
  { rank: 4, player: "@StaticBloom", level: 25, xp: "74,880", change: 0 },
  { rank: 5, player: "@LastPacket", level: 24, xp: "71,260", change: 3 },
];

export const seasonAchievements = [
  { title: "First Signal", description: "Play your first Season 01 game.", symbol: "◉", unlocked: true },
  { title: "No Sleep", description: "Complete seven daily missions.", symbol: "☾", unlocked: true },
  { title: "Glitch Hunter", description: "Find every hidden signal fragment.", symbol: "⌁", unlocked: false },
  { title: "Top Signal", description: "Reach the season top 1,000.", symbol: "♛", unlocked: false },
] as const;

export const seasonRewards = [
  { level: 5, reward: "1,000 XP", symbol: "✦", unlocked: true },
  { level: 10, reward: "Signal Badge", symbol: "◈", unlocked: true },
  { level: 15, reward: "Profile Frame", symbol: "▣", unlocked: false },
  { level: 20, reward: "Lost Signal Collectible", symbol: "◇", unlocked: false },
  { level: 25, reward: "Neon Trail Cosmetic", symbol: "⌁", unlocked: false },
] as const;

export const seasonTimeline = [
  { phase: "01", title: "Season Open", detail: "The signal hunt begins.", status: "Complete" },
  { phase: "02", title: "New Challenges", detail: "Fresh missions arrive weekly.", status: "Current" },
  { phase: "03", title: "Finale Event", detail: "The last transmission goes live.", status: "Upcoming" },
  { phase: "04", title: "Season Close", detail: "Rewards lock and ranks settle.", status: "Upcoming" },
] as const;
