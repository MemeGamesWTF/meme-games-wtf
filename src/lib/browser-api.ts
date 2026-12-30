// What used to be the /api routes. GitHub Pages has no server, so the browser
// asks Supabase directly, with the same public key and the same database rules.
import { isGameSlug, isUuid } from "@/lib/api-security";
import { parseRewardEntitlements } from "@/lib/competitions";
import { parseGameSocialSnapshot } from "@/lib/game-social";
import { parseLeaderboard, type LeaderboardPeriod, type LeaderboardType } from "@/lib/leaderboard";
import { parseGameProgress, parseGameSessionStart, parsePlayerProgress, parseProtectedWriteDecision, parseScoreSubmission } from "@/lib/progression";
import { createClient } from "@/lib/supabase/client";
import { getWtfMarketData } from "@/lib/wtf-market";

type Client = NonNullable<ReturnType<typeof createClient>>;
type Body = Record<string, unknown>;

const sessionKey = "memegames-anon-session";

function reply(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
}

const fail = (error: string, status: number) => reply({ error }, status);

export function anonymousSession() {
  try {
    const existing = window.localStorage.getItem(sessionKey);
    if (isUuid(existing)) return existing;
    const created = crypto.randomUUID();
    window.localStorage.setItem(sessionKey, created);
    return created;
  } catch {
    return crypto.randomUUID();
  }
}

async function signedIn(supabase: Client) {
  const { data: { user }, error } = await supabase.auth.getUser();
  return !error && Boolean(user);
}

async function socialSnapshot(supabase: Client, slug: string) {
  const { data, error } = await supabase.rpc("get_game_social", { p_slug: slug });
  if (error) return fail("Unable to load community activity", 503);
  const snapshot = parseGameSocialSnapshot(data);
  return snapshot ? reply(snapshot) : fail("Game not found", 404);
}

async function changeSocial(supabase: Client, slug: string, payload: Body) {
  if (!await signedIn(supabase)) return fail("Sign in required", 401);
  const { action } = payload;
  let enabled: boolean | null = null;
  let commentId: string | null = null;
  let body: string | null = null;

  if (action === "like" || action === "favorite") {
    if (typeof payload.enabled !== "boolean") return fail("Invalid request", 400);
    enabled = payload.enabled;
  } else if (action === "comment") {
    body = typeof payload.body === "string" ? payload.body.trim() : "";
    if (body.length < 1 || body.length > 500) return fail("Comment must be 1–500 characters", 400);
  } else if (action === "delete-comment") {
    if (!isUuid(payload.commentId)) return fail("Invalid comment", 400);
    commentId = payload.commentId;
  } else {
    return fail("Unsupported action", 400);
  }

  const { data, error } = await supabase.rpc("mutate_game_social", {
    p_slug: slug, p_action: action, p_enabled: enabled, p_comment_id: commentId, p_body: body,
  });
  if (error || !data || typeof data !== "object" || Array.isArray(data)) return fail("Unable to save community activity", 503);
  if (data.ok !== true) return fail("Please wait before trying that again", 429);
  return socialSnapshot(supabase, slug);
}

async function gameRequest(supabase: Client, slug: string, action: string, method: string, payload: Body) {
  if (!isGameSlug(slug)) return fail("Invalid game", 400);

  if (action === "social") {
    return method === "GET" ? socialSnapshot(supabase, slug) : changeSocial(supabase, slug, payload);
  }

  if (action === "events") {
    const { event, eventId } = payload;
    if ((event !== "view" && event !== "play") || !isUuid(eventId)) return fail("Invalid game event", 400);
    const { data, error } = await supabase.rpc("record_game_event", {
      p_slug: slug, p_event_type: event, p_event_id: eventId, p_session_id: anonymousSession(),
    });
    return error ? fail("Unable to record game activity", 503) : reply(data);
  }

  if (!await signedIn(supabase)) return fail("Sign in required", 401);

  if (action === "progress") {
    const { data, error } = await supabase.rpc("get_player_game_progress", { p_slug: slug });
    if (error) return fail("Unable to load player progress", 503);
    const progress = parseGameProgress(data);
    return progress ? reply(progress) : fail("Game or profile not found", 404);
  }

  if (action === "sessions") {
    const { startId } = payload;
    if (!isUuid(startId)) return fail("Invalid session request", 400);
    const clientVersion = typeof payload.clientVersion === "string" ? payload.clientVersion.slice(0, 80) : null;
    const { data, error } = await supabase.rpc("start_game_session", {
      p_slug: slug, p_start_token: startId, p_client_version: clientVersion,
    });
    if (!error && parseProtectedWriteDecision(data)?.status === "rate_limited") {
      return fail("Please wait before starting another saved run", 429);
    }
    const session = parseGameSessionStart(data);
    return error || !session ? fail("Unable to start a saved game session", 503) : reply(session);
  }

  if (action === "scores") {
    const { sessionId, score } = payload;
    if (!isUuid(sessionId) || typeof score !== "number" || !Number.isSafeInteger(score) || score < 0) {
      return fail("Score must be a non-negative whole number", 400);
    }
    const { data, error } = await supabase.rpc("submit_game_score", { p_slug: slug, p_session_id: sessionId, p_score: score });
    const rejected = (status: number, message = "Score couldn't be verified") => reply({ status: "rejected", error: message }, status);
    if (error) return rejected(422);
    const decision = parseProtectedWriteDecision(data);
    if (decision?.status === "flagged") return reply({ status: "flagged" }, 202);
    if (decision?.status === "rate_limited") return rejected(429, "Score couldn't be verified. Please try again.");
    if (decision?.status === "rejected") return rejected(422);
    const result = parseScoreSubmission(data);
    return result ? reply(result) : rejected(422);
  }

  return fail("Not found", 404);
}

async function leaderboard(supabase: Client, query: URLSearchParams) {
  const type = (query.get("type") ?? "global") as LeaderboardType;
  const period = (query.get("period") ?? "week") as LeaderboardPeriod;
  const limit = Number(query.get("pageSize") ?? 25);
  const offset = (Number(query.get("page") ?? 1) - 1) * limit;
  const paging = { p_limit: limit, p_offset: offset };
  const { data, error } = type === "global" ? await supabase.rpc("get_global_leaderboard", { p_period: period, ...paging })
    : type === "legacy" ? await supabase.rpc("get_legacy_leaderboard", { p_period: period, ...paging })
    : type === "triathlon" ? await supabase.rpc("get_triathlon_leaderboard", { p_slug: "meme-triathlon-01", ...paging })
    : await supabase.rpc("get_mega_battle_leaderboard", { p_slug: "mega-battle-01", ...paging });
  const board = parseLeaderboard(data);
  return error || !board ? fail("Unable to load leaderboard", 503) : reply(board);
}

async function handle(input: string, init?: RequestInit) {
  const url = new URL(input, window.location.origin);
  const method = init?.method ?? "GET";
  const [, , area, slug, action] = url.pathname.split("/");

  if (area === "wtf") {
    const market = await getWtfMarketData();
    return market ? reply({ status: "available", ...market }) : reply({ status: "unavailable", source: "DEX Screener" }, 503);
  }
  // Proving a wallet belongs to an account needs a secret key, so it is not offered here.
  if (area === "wallet" && (slug === "status" || slug === "eligibility")) {
    return reply({ status: "unlinked", linkedWallet: null, eligibility: null });
  }
  if (area === "wallet" || area === "mega-battle") return fail("Wallet linking is not available yet", 503);

  const supabase = createClient();
  if (!supabase) return fail("Backend not configured", 503);

  if (area === "games" && slug === "stats") {
    const { data, error } = await supabase.from("game_stats").select("slug,plays_count");
    if (error) return fail("Unable to load game activity", 503);
    return reply({ games: data.flatMap((row) => row.slug ? [{ slug: row.slug, plays: Math.max(0, Number(row.plays_count ?? 0)) }] : []) });
  }
  if (area === "games") {
    return gameRequest(supabase, decodeURIComponent(slug), action, method, init?.body ? JSON.parse(String(init.body)) : {});
  }
  if (area === "leaderboard") return leaderboard(supabase, url.searchParams);

  if (area === "progression") {
    if (!await signedIn(supabase)) return fail("Sign in required", 401);
    const { data, error } = await supabase.rpc("get_player_progress");
    const progress = parsePlayerProgress(data);
    return error || !progress ? fail("Unable to load player progression", 503) : reply(progress);
  }
  if (area === "rewards") {
    if (!await signedIn(supabase)) return fail("Sign in required", 401);
    const { data, error } = await supabase.rpc("get_my_reward_entitlements");
    const rewards = parseRewardEntitlements(data);
    return error || !rewards ? fail("Unable to load rewards", 503) : reply(rewards);
  }
  return fail("Not found", 404);
}

export async function apiFetch(input: string, init?: RequestInit): Promise<Response> {
  try {
    return await handle(input, init);
  } catch {
    return fail("Request failed", 503);
  }
}
