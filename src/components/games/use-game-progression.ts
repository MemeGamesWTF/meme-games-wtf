"use client";

import { apiFetch } from "@/lib/browser-api";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAccount } from "@/components/auth/auth-provider";
import type { Game } from "@/data/games";
import {
  parseGameProgress,
  parseGameSessionStart,
  parseProtectedWriteDecision,
  parseScoreSubmission,
  type GameProgress,
  type ScoreSubmissionResult,
} from "@/lib/progression";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export type RunResult = {
  score: number;
  saved: boolean;
  requiresSignIn: boolean;
  submission: ScoreSubmissionResult | null;
  reviewStatus?: "flagged" | "rejected";
};

export type GameCampaign = {
  type: "triathlon";
  slug: "meme-triathlon-01";
};

export function useGameProgression(game: Game, campaign?: GameCampaign) {
  const configured = isSupabaseConfigured();
  const { user, refreshProfile } = useAccount();
  const [progress, setProgress] = useState<GameProgress | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [result, setResult] = useState<RunResult | null>(null);
  const [loadingProgress, setLoadingProgress] = useState(configured && Boolean(user));
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const startingRef = useRef(false);
  const submittingRef = useRef(false);

  const loadProgress = useCallback(async () => {
    if (!configured || !user) {
      setProgress(null);
      setLoadingProgress(false);
      return null;
    }

    setLoadingProgress(true);
    try {
      const response = await apiFetch(`/api/games/${encodeURIComponent(game.slug)}/progress`, { cache: "no-store" });
      const payload: unknown = await response.json();
      const nextProgress = response.ok ? parseGameProgress(payload) : null;
      if (!nextProgress) throw new Error("Progress unavailable");
      setProgress(nextProgress);
      return nextProgress;
    } catch {
      setProgress(null);
      return null;
    } finally {
      setLoadingProgress(false);
    }
  }, [configured, game.slug, user]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadProgress(), 0);
    return () => window.clearTimeout(timer);
  }, [loadProgress]);

  const startSession = useCallback(async () => {
    if (startingRef.current) return false;
    startingRef.current = true;
    setStarting(true);
    setError("");
    setResult(null);
    setSessionId(null);

    if (!configured || !user) {
      if (campaign) {
        setError(configured ? "SIGN IN TO START THIS TRIATHLON STAGE." : "TRIATHLON SAVING IS NOT CONFIGURED.");
        setStarting(false);
        startingRef.current = false;
        return false;
      }
      setStarting(false);
      startingRef.current = false;
      return true;
    }

    try {
      const response = await apiFetch(`/api/games/${encodeURIComponent(game.slug)}/sessions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          campaign: campaign?.type,
          campaignSlug: campaign?.slug,
          clientVersion: "web-placeholder-v1",
          startId: crypto.randomUUID(),
        }),
      });
      const payload: unknown = await response.json();
      const session = response.ok ? parseGameSessionStart(payload) : null;
      if (!session) {
        const message = payload && typeof payload === "object" && "error" in payload
          ? String((payload as { error?: unknown }).error)
          : "Session unavailable";
        throw new Error(message);
      }
      setSessionId(session.sessionId);
      return true;
    } catch (caught) {
      setError(campaign && caught instanceof Error
        ? caught.message.toUpperCase()
        : "YOUR RUN CAN CONTINUE, BUT SCORE SAVING IS CURRENTLY UNAVAILABLE.");
      return false;
    } finally {
      setStarting(false);
      startingRef.current = false;
    }
  }, [campaign, configured, game.slug, user]);

  const submitScore = useCallback(async (score: number) => {
    if (submittingRef.current) return null;
    submittingRef.current = true;
    setSubmitting(true);
    setError("");

    if (!configured || !user) {
      const guestResult: RunResult = { score, saved: false, requiresSignIn: true, submission: null };
      setResult(guestResult);
      setSubmitting(false);
      submittingRef.current = false;
      return guestResult;
    }

    if (!sessionId) {
      const unsavedResult: RunResult = { score, saved: false, requiresSignIn: false, submission: null };
      setResult(unsavedResult);
      setError("WE COULDN'T SAVE YOUR SCORE. START A NEW RUN AND TRY AGAIN.");
      setSubmitting(false);
      submittingRef.current = false;
      return unsavedResult;
    }

    try {
      const response = await apiFetch(`/api/games/${encodeURIComponent(game.slug)}/scores`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          campaign: campaign?.type,
          campaignSlug: campaign?.slug,
          sessionId,
          score,
        }),
      });
      const payload: unknown = await response.json();
      const decision = parseProtectedWriteDecision(
        payload && typeof payload === "object" && "status" in payload
          ? { ok: false, status: (payload as { status?: unknown }).status }
          : payload,
      );

      if (decision?.status === "flagged") {
        const flaggedResult: RunResult = { score, saved: false, requiresSignIn: false, submission: null, reviewStatus: "flagged" };
        setResult(flaggedResult);
        return flaggedResult;
      }
      if (decision?.status === "rejected" || decision?.status === "rate_limited") {
        const rejectedResult: RunResult = { score, saved: false, requiresSignIn: false, submission: null, reviewStatus: "rejected" };
        setResult(rejectedResult);
        setError("SCORE COULDN'T BE VERIFIED. PLEASE TRY AGAIN.");
        return rejectedResult;
      }
      if (!response.ok) {
        const message = payload && typeof payload === "object" && "error" in payload
          ? String((payload as { error?: unknown }).error)
          : "Score service unavailable";
        throw new Error(message);
      }

      const submission = parseScoreSubmission(payload);
      if (!submission) throw new Error("Score rejected");

      const savedResult: RunResult = { score: submission.score, saved: true, requiresSignIn: false, submission };
      setResult(savedResult);
      setProgress({
        bestScore: submission.personalBest,
        completedRuns: submission.completedRuns,
        profileXp: submission.totalXp,
        memeRank: submission.memeRank,
      });
      await refreshProfile();
      return savedResult;
    } catch (caught) {
      const unsavedResult: RunResult = { score, saved: false, requiresSignIn: false, submission: null };
      setResult(unsavedResult);
      setError(campaign && caught instanceof Error
        ? caught.message.toUpperCase()
        : "WE COULDN'T SAVE YOUR SCORE. RETRY IS SAFE.");
      return unsavedResult;
    } finally {
      setSubmitting(false);
      submittingRef.current = false;
    }
  }, [campaign, configured, game.slug, refreshProfile, sessionId, user]);

  return {
    backendMode: configured,
    error,
    loadProgress,
    loadingProgress,
    progress,
    result,
    sessionReady: !configured || !user || Boolean(sessionId),
    signedIn: Boolean(user),
    startSession,
    starting,
    submitScore,
    submitting,
  };
}
