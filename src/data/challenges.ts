import type { GameAccent } from "@/data/games";

export type ChallengeStatus = "Live" | "Ending Soon" | "New";

export type Challenge = {
  id: string;
  title: string;
  description: string;
  timeRemaining: string;
  players: string;
  reward: string;
  status: ChallengeStatus;
  accent: GameAccent;
};

export const challenges: Challenge[] = [
  {
    id: "speed-run-showdown",
    title: "Speed Run Showdown",
    description: "Beat the fastest time and claim the top spot.",
    timeRemaining: "",
    players: "",
    reward: "10,000 XP",
    status: "Live",
    accent: "purple",
  },
  {
    id: "meme-brawl",
    title: "Meme Brawl",
    description: "Climb the challenge leaderboard before time runs out.",
    timeRemaining: "",
    players: "",
    reward: "Rare Badge",
    status: "Ending Soon",
    accent: "pink",
  },
  {
    id: "parkour-masters",
    title: "Parkour Masters",
    description: "Reach the highest score across a shifting course.",
    timeRemaining: "",
    players: "",
    reward: "Season Points",
    status: "New",
    accent: "cyan",
  },
];
