import type { Challenge } from "@/data/challenges";
import type { Game } from "@/data/games";

export type BattleTeamId = "chaos" | "glitch";

export type BattleTeam = {
  id: BattleTeamId;
  name: string;
  identity: string;
  symbol: string;
};

export const battleTeams: BattleTeam[] = [
  {
    id: "chaos",
    name: "Team Chaos",
    identity: "Fast, fearless and always one move from glorious disaster.",
    symbol: "✹",
  },
  {
    id: "glitch",
    name: "Team Glitch",
    identity: "Precise, unpredictable and built to break every pattern.",
    symbol: "⌁",
  },
];

export const battleGames: Game[] = [
  {
    id: "battle-chaos-dash",
    slug: "chaos-dash",
    title: "Chaos Dash",
    category: "Team Runner",
    description: "Race through a collapsing arena and bank points for your team.",
    plays: "",
    badge: "Mega Battle",
    accent: "pink",
    artStyle: "track",
  },
  {
    id: "battle-glitch-arena",
    slug: "glitch-arena",
    title: "Glitch Arena",
    category: "Battle Arcade",
    description: "Read the broken patterns and survive the arena for your team.",
    plays: "",
    badge: "Mega Battle",
    accent: "cyan",
    artStyle: "burst",
  },
  {
    id: "battle-signal-siege",
    slug: "signal-siege",
    title: "Signal Siege",
    category: "Team Defense",
    description: "Defend your signal and deny the opposing team a clean route.",
    plays: "",
    badge: "Mega Battle",
    accent: "purple",
    artStyle: "stack",
  },
  {
    id: "battle-meme-rush",
    slug: "meme-rush",
    title: "Meme Rush",
    category: "Speed Challenge",
    description: "Chain quick reactions into a score your whole team can use.",
    plays: "",
    badge: "Mega Battle",
    accent: "lime",
    artStyle: "track",
  },
  {
    id: "battle-last-transmission",
    slug: "last-transmission",
    title: "Last Transmission",
    category: "Signal Survival",
    description: "Keep the final relay alive while the network closes in.",
    plays: "",
    badge: "Mega Battle",
    accent: "cyan",
    artStyle: "orbit",
  },
  {
    id: "battle-team-havoc",
    slug: "team-havoc",
    title: "Team Havoc",
    category: "Party Battle",
    description: "Turn coordinated chaos into a massive team-point run.",
    plays: "",
    badge: "Mega Battle",
    accent: "pink",
    artStyle: "burst",
  },
];

export const battleMissions = [
  { id: "play-three", title: "Play 3 battle games", progress: "0 / 3", value: 0, maximum: 3, reward: "+750 XP", status: "Not started" },
  { id: "team-points", title: "Score 10,000 team points", progress: "0 / 10,000", value: 0, maximum: 10000, reward: "+2,000 Team Points", status: "Not started" },
  { id: "win-two", title: "Win 2 challenges", progress: "0 / 2", value: 0, maximum: 2, reward: "+1,200 XP", status: "Not started" },
  { id: "team-streak", title: "Complete a team streak", progress: "0 / 1", value: 0, maximum: 1, reward: "Streak Badge", status: "Not started" },
] as const;

export const battleChallenges: Challenge[] = [
  {
    id: "team-speedrun",
    title: "Team Speedrun",
    description: "Set the fastest combined time and push your team up the battle meter.",
    timeRemaining: "",
    players: "",
    reward: "4,000 Team Points",
    status: "Live",
    accent: "cyan",
  },
  {
    id: "double-score-hour",
    title: "Double Score Hour",
    description: "Every completed run earns double team points until the clock expires.",
    timeRemaining: "",
    players: "",
    reward: "2× Team Points",
    status: "Ending Soon",
    accent: "pink",
  },
  {
    id: "last-team-standing",
    title: "Last Team Standing",
    description: "Survive the elimination rounds and secure the final team-point bonus.",
    timeRemaining: "",
    players: "",
    reward: "Victory Badge",
    status: "New",
    accent: "purple",
  },
];

export const battleTimeline = [
  { phase: "01", title: "Team Selection", detail: "Choose the side you will represent.", status: "Complete" },
  { phase: "02", title: "Battle Live", detail: "Play games and earn points for your team.", status: "Current" },
  { phase: "03", title: "Final Push", detail: "Every last game can change the result.", status: "Upcoming" },
  { phase: "04", title: "Winner Crowned", detail: "The leading team claims Mega Battle 01.", status: "Upcoming" },
  { phase: "05", title: "Battle Close", detail: "Scores lock and final results are recorded.", status: "Upcoming" },
] as const;
