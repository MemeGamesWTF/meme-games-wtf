"use client";

import { apiFetch } from "@/lib/browser-api";
import { useCallback, useEffect, useState } from "react";
import {
  parseLeaderboard,
  type LeaderboardPeriod,
  type LeaderboardResponse,
  type LeaderboardType,
} from "@/lib/leaderboard";

export type LeaderboardLoadState = "loading" | "ready" | "unconfigured" | "error";

export function useLeaderboard(
  type: LeaderboardType,
  period: LeaderboardPeriod = "week",
  page = 1,
  pageSize = 25,
) {
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [state, setState] = useState<LeaderboardLoadState>("loading");

  const load = useCallback(async () => {
    setState("loading");
    try {
      const query = new URLSearchParams({
        type,
        period,
        page: String(page),
        pageSize: String(pageSize),
      });
      const response = await apiFetch(`/api/leaderboard?${query}`, { cache: "no-store" });
      const payload: unknown = await response.json();
      if (!response.ok) {
        const message = payload && typeof payload === "object" && "error" in payload
          ? String((payload as { error: unknown }).error)
          : "";
        setData(null);
        setState(message === "Backend not configured" ? "unconfigured" : "error");
        return;
      }
      const parsed = parseLeaderboard(payload);
      if (!parsed) throw new Error("Invalid leaderboard response");
      setData(parsed);
      setState("ready");
    } catch {
      setData(null);
      setState("error");
    }
  }, [page, pageSize, period, type]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  return { data, state, reload: load };
}
