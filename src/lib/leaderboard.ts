import { isCompetitionStatus, type CompetitionStatus, type RewardStatus } from "@/lib/competitions";

export type LeaderboardType = "global" | "triathlon" | "mega-battle" | "legacy";
export type LeaderboardPeriod = "today" | "week" | "month" | "all-time";

export type LeaderboardEntry = {
  userId: string;
  rank: number;
  username: string | null;
  displayName: string | null;
  avatarUrl: string | null;
  memeRank: string;
  score: number;
  gamesCompleted: number;
  gameScores?: Array<number | null>;
  teamSlug?: string;
  teamName?: string;
  teamRank?: number;
  isWinner?: boolean;
  rewardStatus?: RewardStatus;
  rewardLabel?: string;
};

export type LeaderboardTeam = {
  id: string;
  slug: string;
  name: string;
  score: number;
  memberCount: number;
  rank?: number;
  isWinner?: boolean;
  highestIndividual?: number;
};

export type LeaderboardCompetition = {
  slug: string;
  name: string;
  status: CompetitionStatus;
  startsAt: string;
  endsAt: string;
  games?: Array<{
    slug: string;
    title: string;
    position: number;
    normalizationTarget: number | null;
  }>;
};

export type LeaderboardResponse = {
  type: LeaderboardType;
  period: LeaderboardPeriod | "campaign";
  totalCount: number;
  entries: LeaderboardEntry[];
  currentUser: LeaderboardEntry | null;
  competition: LeaderboardCompetition | null;
  teams: LeaderboardTeam[];
  frozen: boolean;
  settlementStatus: "locked" | "settled" | "archived" | null;
  rulesVersion: string | null;
  lockedAt: string | null;
  settledAt: string | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function finiteNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function nullableString(value: unknown) {
  return typeof value === "string" ? value : value === null ? null : null;
}

function parseEntry(value: unknown): LeaderboardEntry | null {
  if (!isRecord(value)) return null;
  const rank = finiteNumber(value.rank);
  const score = finiteNumber(value.score);
  const gamesCompleted = finiteNumber(value.gamesCompleted);
  if (typeof value.userId !== "string" || rank === null || score === null || gamesCompleted === null) return null;

  const gameScores = Array.isArray(value.gameScores)
    ? value.gameScores.map((item) => finiteNumber(item))
    : undefined;

  return {
    userId: value.userId,
    rank,
    username: nullableString(value.username),
    displayName: nullableString(value.displayName),
    avatarUrl: nullableString(value.avatarUrl),
    memeRank: typeof value.memeRank === "string" ? value.memeRank : "Normie",
    score,
    gamesCompleted,
    gameScores,
    teamSlug: typeof value.teamSlug === "string" ? value.teamSlug : undefined,
    teamName: typeof value.teamName === "string" ? value.teamName : undefined,
    teamRank: finiteNumber(value.teamRank) ?? undefined,
    isWinner: typeof value.isWinner === "boolean" ? value.isWinner : undefined,
    rewardStatus: (value.rewardStatus === "pending" || value.rewardStatus === "approved" || value.rewardStatus === "claimed" || value.rewardStatus === "paid" || value.rewardStatus === "cancelled") ? value.rewardStatus : undefined,
    rewardLabel: typeof value.rewardLabel === "string" ? value.rewardLabel : undefined,
  };
}

export function parseLeaderboard(value: unknown): LeaderboardResponse | null {
  if (!isRecord(value)) return null;
  if (!(["global", "triathlon", "mega-battle", "legacy"] as const).includes(value.type as LeaderboardType)) return null;
  if (!Array.isArray(value.entries)) return null;

  const entries = value.entries.map(parseEntry).filter((entry): entry is LeaderboardEntry => Boolean(entry));
  const currentUser = value.currentUser === null ? null : parseEntry(value.currentUser);
  const totalCount = finiteNumber(value.totalCount);
  if (totalCount === null) return null;

  const teams: LeaderboardTeam[] = Array.isArray(value.teams)
    ? value.teams.flatMap((team) => {
        if (!isRecord(team)) return [];
        const score = finiteNumber(team.score);
        const memberCount = finiteNumber(team.memberCount);
        if (typeof team.id !== "string" || typeof team.slug !== "string" || typeof team.name !== "string" || score === null || memberCount === null) return [];
        return [{
          id: team.id,
          slug: team.slug,
          name: team.name,
          score,
          memberCount,
          rank: finiteNumber(team.rank) ?? undefined,
          isWinner: typeof team.isWinner === "boolean" ? team.isWinner : undefined,
          highestIndividual: finiteNumber(team.highestIndividual) ?? undefined,
        }];
      })
    : [];

  let competition: LeaderboardCompetition | null = null;
  if (isRecord(value.competition) && typeof value.competition.slug === "string" && typeof value.competition.name === "string") {
    if (!isCompetitionStatus(value.competition.status)) return null;
    const status = value.competition.status;
    const games = Array.isArray(value.competition.games)
      ? value.competition.games.flatMap((game) => {
          if (!isRecord(game) || typeof game.slug !== "string" || typeof game.title !== "string") return [];
          const position = finiteNumber(game.position);
          if (position === null) return [];
          return [{
            slug: game.slug,
            title: game.title,
            position,
            normalizationTarget: finiteNumber(game.normalizationTarget),
          }];
        })
      : undefined;
    competition = {
      slug: value.competition.slug,
      name: value.competition.name,
      status,
      startsAt: typeof value.competition.startsAt === "string" ? value.competition.startsAt : "",
      endsAt: typeof value.competition.endsAt === "string" ? value.competition.endsAt : "",
      games,
    };
  }

  return {
    type: value.type as LeaderboardType,
    period: value.period === "campaign" ? "campaign" : value.period as LeaderboardPeriod,
    totalCount,
    entries,
    currentUser,
    competition,
    teams,
    frozen: value.frozen === true,
    settlementStatus: value.settlementStatus === "locked" || value.settlementStatus === "settled" || value.settlementStatus === "archived" ? value.settlementStatus : null,
    rulesVersion: typeof value.rulesVersion === "string" ? value.rulesVersion : null,
    lockedAt: typeof value.lockedAt === "string" ? value.lockedAt : null,
    settledAt: typeof value.settledAt === "string" ? value.settledAt : null,
  };
}

export function leaderboardPlayerName(entry: LeaderboardEntry) {
  return entry.username ? `@${entry.username.replace(/^@/, "")}` : entry.displayName || "MemeGames Player";
}

