export type EngagementMetrics = {
  views: number;
  plays: number;
  likes: number;
  comments: number;
};

export type SocialComment = {
  id: string;
  body: string;
  createdAt: string;
  displayName: string | null;
  username: string | null;
  avatarUrl: string | null;
  canDelete: boolean;
};

export type GameSocialSnapshot = {
  gameId: string;
  stats: EngagementMetrics;
  isLiked: boolean;
  isFavorite: boolean;
  commentsList: SocialComment[];
  recentSlugs: string[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function safeCount(value: unknown) {
  const count = typeof value === "number" ? value : Number(value);
  return Number.isFinite(count) && count >= 0 ? Math.floor(count) : 0;
}

function parseComment(value: unknown): SocialComment | null {
  if (!isRecord(value) || typeof value.id !== "string" || typeof value.body !== "string" || typeof value.createdAt !== "string") {
    return null;
  }

  return {
    id: value.id,
    body: value.body,
    createdAt: value.createdAt,
    displayName: typeof value.displayName === "string" ? value.displayName : null,
    username: typeof value.username === "string" ? value.username : null,
    avatarUrl: typeof value.avatarUrl === "string" ? value.avatarUrl : null,
    canDelete: value.canDelete === true,
  };
}

export function parseGameSocialSnapshot(value: unknown): GameSocialSnapshot | null {
  if (!isRecord(value) || typeof value.gameId !== "string" || !isRecord(value.stats)) {
    return null;
  }

  const comments = Array.isArray(value.commentsList)
    ? value.commentsList.map(parseComment).filter((comment): comment is SocialComment => Boolean(comment))
    : [];
  const recentSlugs = Array.isArray(value.recentSlugs)
    ? value.recentSlugs.filter((slug): slug is string => typeof slug === "string")
    : [];

  return {
    gameId: value.gameId,
    stats: {
      views: safeCount(value.stats.views),
      plays: safeCount(value.stats.plays),
      likes: safeCount(value.stats.likes),
      comments: safeCount(value.stats.comments),
    },
    isLiked: value.isLiked === true,
    isFavorite: value.isFavorite === true,
    commentsList: comments,
    recentSlugs,
  };
}

export function formatRelativeTime(value: string) {
  const timestamp = new Date(value).getTime();
  const elapsedSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));

  if (!Number.isFinite(timestamp) || elapsedSeconds < 10) return "Just now";
  if (elapsedSeconds < 60) return `${elapsedSeconds}s ago`;

  const minutes = Math.floor(elapsedSeconds / 60);
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;

  return new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(new Date(timestamp));
}
