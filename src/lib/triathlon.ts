import { isCompetitionStatus, type CompetitionStatus } from "@/lib/competitions";

export type TriathlonStageStatus = "locked" | "available" | "in_progress" | "completed";

export type TriathlonStageProgress = {
  position: number;
  slug: string;
  title: string;
  status: TriathlonStageStatus;
  rawScore: number | null;
  score: number | null;
  completedAt: string | null;
};

export type TriathlonProgress = {
  campaign: {
    slug: string;
    name: string;
    status: CompetitionStatus;
    startsAt: string;
    endsAt: string;
  };
  signedIn: boolean;
  status: "not_started" | "active" | "completed";
  currentStage: number;
  completed: boolean;
  completedAt: string | null;
  completedGames: number;
  combinedScore: number;
  stages: TriathlonStageProgress[];
};

function record(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function nonNegativeInteger(value: unknown) {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : null;
}

function nullableScore(value: unknown) {
  return value === null ? null : nonNegativeInteger(value);
}

export function parseTriathlonProgress(value: unknown): TriathlonProgress | null {
  const payload = record(value);
  const campaign = record(payload?.campaign);
  if (!payload || !campaign) return null;

  if (
    typeof campaign.slug !== "string" ||
    typeof campaign.name !== "string" ||
    !isCompetitionStatus(campaign.status) ||
    typeof campaign.startsAt !== "string" ||
    typeof campaign.endsAt !== "string" ||
    typeof payload.signedIn !== "boolean" ||
    (payload.status !== "not_started" && payload.status !== "active" && payload.status !== "completed") ||
    typeof payload.completed !== "boolean" ||
    !Array.isArray(payload.stages)
  ) {
    return null;
  }

  const currentStage = nonNegativeInteger(payload.currentStage);
  const completedGames = nonNegativeInteger(payload.completedGames);
  const combinedScore = nonNegativeInteger(payload.combinedScore);
  if (currentStage === null || currentStage < 1 || currentStage > 4 || completedGames === null || completedGames > 3 || combinedScore === null) return null;

  const stages = payload.stages.flatMap((item): TriathlonStageProgress[] => {
    const stage = record(item);
    if (!stage) return [];
    const position = nonNegativeInteger(stage.position);
    const rawScore = nullableScore(stage.rawScore);
    const score = nullableScore(stage.score);
    if (
      position === null || position < 1 || position > 3 ||
      typeof stage.slug !== "string" || typeof stage.title !== "string" ||
      !(["locked", "available", "in_progress", "completed"] as const).includes(stage.status as TriathlonStageStatus) ||
      (stage.rawScore !== null && rawScore === null) ||
      (stage.score !== null && score === null) ||
      (stage.completedAt !== null && typeof stage.completedAt !== "string")
    ) return [];

    return [{
      position,
      slug: stage.slug,
      title: stage.title,
      status: stage.status as TriathlonStageStatus,
      rawScore,
      score,
      completedAt: stage.completedAt as string | null,
    }];
  });

  if (stages.length !== 3) return null;

  return {
    campaign: {
      slug: campaign.slug,
      name: campaign.name,
      status: campaign.status,
      startsAt: campaign.startsAt,
      endsAt: campaign.endsAt,
    },
    signedIn: payload.signedIn,
    status: payload.status,
    currentStage,
    completed: payload.completed,
    completedAt: payload.completedAt === null || typeof payload.completedAt === "string" ? payload.completedAt : null,
    completedGames,
    combinedScore,
    stages: stages.sort((left, right) => left.position - right.position),
  };
}

