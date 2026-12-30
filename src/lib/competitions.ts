export const competitionStatuses = [
  "draft",
  "scheduled",
  "live",
  "closing",
  "locked",
  "settled",
  "archived",
  "cancelled",
] as const;

export type CompetitionStatus = (typeof competitionStatuses)[number];
export type CompetitionType = "triathlon" | "mega_battle";
export type SettlementStatus = "locked" | "settled" | "archived";
export type RewardStatus = "pending" | "approved" | "claimed" | "paid" | "cancelled";
export type RewardType = "token" | "xp" | "badge" | "collectible" | "manual";

export type CompetitionSettlement = {
  id: string;
  competitionType: CompetitionType;
  competitionId: string;
  status: SettlementStatus;
  rulesVersion: string;
  lockedAt: string;
  settledAt: string | null;
  participantCount: number;
};

export type SettlementEntry = {
  userId: string;
  rank: number;
  teamId: string | null;
  teamRank: number | null;
  finalScore: number;
  completedGames: number;
  gameScores: Array<number | null>;
  isWinner: boolean;
  rewardTierId: string | null;
};

export type RewardTier = {
  id: string;
  competitionType: CompetitionType;
  competitionId: string;
  rankFrom: number;
  rankTo: number | null;
  winningTeamOnly: boolean;
  rewardType: RewardType;
  rewardAsset: string | null;
  rewardAmount: number | null;
  label: string;
};

export type RewardEntitlement = {
  id: string;
  competitionType: CompetitionType;
  competitionId: string;
  competitionName: string;
  placement: number;
  rewardType: RewardType;
  rewardAsset: string | null;
  rewardAmount: number | null;
  rewardLabel: string;
  status: RewardStatus;
  createdAt: string;
  updatedAt: string;
};

export function isCompetitionStatus(value: unknown): value is CompetitionStatus {
  return typeof value === "string" && competitionStatuses.includes(value as CompetitionStatus);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function parseRewardEntitlements(value: unknown): RewardEntitlement[] | null {
  if (!Array.isArray(value)) return null;

  const parsed: RewardEntitlement[] = [];
  for (const item of value) {
    if (!isRecord(item)) return null;
    if (
      typeof item.id !== "string" ||
      (item.competitionType !== "triathlon" && item.competitionType !== "mega_battle") ||
      typeof item.competitionId !== "string" ||
      typeof item.competitionName !== "string" ||
      typeof item.placement !== "number" || !Number.isSafeInteger(item.placement) || item.placement < 1 ||
      !(item.rewardType === "token" || item.rewardType === "xp" || item.rewardType === "badge" || item.rewardType === "collectible" || item.rewardType === "manual") ||
      (item.rewardAsset !== null && typeof item.rewardAsset !== "string") ||
      (item.rewardAmount !== null && typeof item.rewardAmount !== "number") ||
      typeof item.rewardLabel !== "string" ||
      !(item.status === "pending" || item.status === "approved" || item.status === "claimed" || item.status === "paid" || item.status === "cancelled") ||
      typeof item.createdAt !== "string" || typeof item.updatedAt !== "string"
    ) return null;

    parsed.push(item as RewardEntitlement);
  }
  return parsed;
}

export function competitionStateCopy(status: CompetitionStatus) {
  if (status === "scheduled" || status === "draft") return { label: "Upcoming", message: "This competition has not started yet." };
  if (status === "closing" || status === "locked") return { label: "Finalizing Results", message: "Results are being verified. Live competition actions are closed." };
  if (status === "settled" || status === "archived") return { label: "Competition Complete", message: "These are the official frozen results." };
  if (status === "cancelled") return { label: "Competition Cancelled", message: "Participation is closed and no winner settlement will be created." };
  return { label: "Live", message: "Competition participation is open." };
}
