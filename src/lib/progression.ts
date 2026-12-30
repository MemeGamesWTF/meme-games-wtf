export type GameProgress = {
  bestScore: number | null;
  completedRuns: number;
  profileXp: number;
  memeRank: string;
};

export type ScoreSubmissionResult = {
  ok: true;
  duplicate: boolean;
  score: number;
  personalBest: number;
  isPersonalBest: boolean;
  xpEarned: number;
  totalXp: number;
  memeRank: string;
  completedRuns: number;
};

export type GameSessionStart = {
  ok: true;
  sessionId: string;
  startedAt: string;
};

export type ProtectedWriteDecision = {
  ok: false;
  status: "flagged" | "rejected" | "rate_limited";
};

export type RecentScore = {
  id: string;
  gameSlug: string;
  gameTitle: string;
  score: number;
  createdAt: string;
};

export type PlayerProgress = {
  xp: number;
  memeRank: string;
  gamesCompleted: number;
  personalBests: number;
  recentScores: RecentScore[];
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function asNonNegativeInteger(value: unknown) {
  const number = typeof value === "number" ? value : Number(value);
  return Number.isSafeInteger(number) && number >= 0 ? number : null;
}

function asString(value: unknown) {
  return typeof value === "string" && value.length > 0 ? value : null;
}

export function parseGameSessionStart(value: unknown): GameSessionStart | null {
  const record = asRecord(value);
  if (!record || record.ok !== true) return null;
  const sessionId = asString(record.sessionId);
  const startedAt = asString(record.startedAt);
  return sessionId && startedAt ? { ok: true, sessionId, startedAt } : null;
}

export function parseProtectedWriteDecision(value: unknown): ProtectedWriteDecision | null {
  const record = asRecord(value);
  if (!record || record.ok !== false) return null;
  if (record.status !== "flagged" && record.status !== "rejected" && record.status !== "rate_limited") return null;
  return { ok: false, status: record.status };
}

export function parseGameProgress(value: unknown): GameProgress | null {
  const record = asRecord(value);
  if (!record) return null;
  const bestScore = record.bestScore === null ? null : asNonNegativeInteger(record.bestScore);
  const completedRuns = asNonNegativeInteger(record.completedRuns);
  const profileXp = asNonNegativeInteger(record.profileXp);
  const memeRank = asString(record.memeRank);
  if (completedRuns === null || profileXp === null || !memeRank) return null;
  if (record.bestScore !== null && bestScore === null) return null;
  return { bestScore, completedRuns, profileXp, memeRank };
}

export function parseScoreSubmission(value: unknown): ScoreSubmissionResult | null {
  const record = asRecord(value);
  if (!record || record.ok !== true || typeof record.duplicate !== "boolean" || typeof record.isPersonalBest !== "boolean") return null;
  const score = asNonNegativeInteger(record.score);
  const personalBest = asNonNegativeInteger(record.personalBest);
  const xpEarned = asNonNegativeInteger(record.xpEarned);
  const totalXp = asNonNegativeInteger(record.totalXp);
  const completedRuns = asNonNegativeInteger(record.completedRuns);
  const memeRank = asString(record.memeRank);
  if (score === null || personalBest === null || xpEarned === null || totalXp === null || completedRuns === null || !memeRank) return null;
  return { ok: true, duplicate: record.duplicate, score, personalBest, isPersonalBest: record.isPersonalBest, xpEarned, totalXp, memeRank, completedRuns };
}

export function parsePlayerProgress(value: unknown): PlayerProgress | null {
  const record = asRecord(value);
  if (!record) return null;
  const xp = asNonNegativeInteger(record.xp);
  const memeRank = asString(record.memeRank);
  const gamesCompleted = asNonNegativeInteger(record.gamesCompleted);
  const personalBests = asNonNegativeInteger(record.personalBests);
  if (xp === null || !memeRank || gamesCompleted === null || personalBests === null || !Array.isArray(record.recentScores)) return null;

  const recentScores = record.recentScores.flatMap((item): RecentScore[] => {
    const score = asRecord(item);
    if (!score) return [];
    const id = asString(score.id);
    const gameSlug = asString(score.gameSlug);
    const gameTitle = asString(score.gameTitle);
    const value = asNonNegativeInteger(score.score);
    const createdAt = asString(score.createdAt);
    return id && gameSlug && gameTitle && value !== null && createdAt
      ? [{ id, gameSlug, gameTitle, score: value, createdAt }]
      : [];
  });

  return { xp, memeRank, gamesCompleted, personalBests, recentScores };
}
