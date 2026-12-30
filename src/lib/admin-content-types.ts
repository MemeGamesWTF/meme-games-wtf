export const competitionStatuses = ["draft", "scheduled", "live", "closing", "locked", "settled", "archived", "cancelled"] as const;
export type CompetitionStatus = (typeof competitionStatuses)[number];

export type AdminGame = {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string | null;
  thumbnailUrl: string | null;
  status: "active" | "draft" | "archived";
  isActive: boolean;
  plays: number;
  scoreDirection: "higher_is_better";
  minValidScore: number | null;
  maxReasonableScore: number | null;
  minSessionSeconds: number | null;
  maxSessionSeconds: number | null;
  updatedAt: string;
};

export type AdminCompetitionSummary = {
  id: string;
  name: string;
  slug: string;
  status: CompetitionStatus;
  startsAt: string;
  endsAt: string;
  participants: number;
  updatedAt: string;
  completed?: number;
  teams?: number;
  contributions?: number;
};

export type AdminRewardTier = {
  id?: string;
  label: string;
  rankFrom: number;
  rankTo: number | null;
  rewardType: "token" | "xp" | "badge" | "collectible" | "manual";
  rewardAmount: number | null;
  rewardAsset: string | null;
};

export type AdminGameOption = { id: string; title: string; slug: string };
export type AdminAuditItem = { event: string; at: string; metadata: unknown };
export type AdminTopPlayer = { name: string; score: number };

export type AdminTriathlon = {
  competition: AdminCompetitionSummary;
  games: Array<AdminGameOption & { gameId: string; position: number; normalizationTarget: number | null }>;
  availableGames: AdminGameOption[];
  participants: number;
  completed: number;
  topPlayers: AdminTopPlayer[];
  rewardTiers: AdminRewardTier[];
  audit: AdminAuditItem[];
};

export type AdminMegaBattle = {
  competition: AdminCompetitionSummary;
  teams: Array<{ id?: string; name: string; slug: string; members: number; score: number }>;
  games: Array<AdminGameOption & { gameId: string; pointsMultiplier: number; maxTeamPoints: number | null }>;
  availableGames: AdminGameOption[];
  participants: number;
  contributions: number;
  topPlayers: AdminTopPlayer[];
  rewardTiers: AdminRewardTier[];
  audit: AdminAuditItem[];
};

export type AdminGamePayload = Omit<AdminGame, "id" | "plays" | "updatedAt">;
export type AdminTriathlonPayload = {
  name: string;
  slug: string;
  status: "draft" | "scheduled";
  startsAt: string;
  endsAt: string;
  games: Array<{ gameId: string; normalizationTarget: number | null }>;
  rewardTiers: AdminRewardTier[];
};
export type AdminMegaBattlePayload = {
  name: string;
  slug: string;
  status: "draft" | "scheduled";
  startsAt: string;
  endsAt: string;
  teams: Array<{ name: string; slug: string }>;
  games: Array<{ gameId: string; pointsMultiplier: number; maxTeamPoints: number | null }>;
};

