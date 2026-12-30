"use client";

import { apiFetch } from "@/lib/browser-api";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/config";

type GameStatsContextValue = {
  configured: boolean;
  loading: boolean;
  playsBySlug: Record<string, number>;
};

const GameStatsContext = createContext<GameStatsContextValue>({
  configured: false,
  loading: false,
  playsBySlug: {},
});

export function GameStatsProvider({ children }: { children: ReactNode }) {
  const configured = isSupabaseConfigured();
  const [loading, setLoading] = useState(configured);
  const [playsBySlug, setPlaysBySlug] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!configured) return;

    const controller = new AbortController();

    async function loadStats() {
      try {
        const response = await apiFetch("/api/games/stats", {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) throw new Error("Unable to load game stats");

        const payload = (await response.json()) as {
          games?: Array<{ slug?: unknown; plays?: unknown }>;
        };
        const nextStats: Record<string, number> = {};

        for (const game of payload.games ?? []) {
          if (typeof game.slug === "string" && typeof game.plays === "number") {
            nextStats[game.slug] = game.plays;
          }
        }

        setPlaysBySlug(nextStats);
      } catch (error) {
        if (!(error instanceof DOMException && error.name === "AbortError")) {
          setPlaysBySlug({});
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadStats();
    return () => controller.abort();
  }, [configured]);

  const value = useMemo(
    () => ({ configured, loading, playsBySlug }),
    [configured, loading, playsBySlug],
  );

  return <GameStatsContext.Provider value={value}>{children}</GameStatsContext.Provider>;
}

function formatPlayCount(value: number) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(value >= 10_000_000 ? 0 : 1).replace(/\.0$/, "")}M plays`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1).replace(/\.0$/, "")}K plays`;
  return `${value.toLocaleString("en-US")} plays`;
}

// `base` is the play total carried over from the original site; new plays are added on top.
export function GamePlayMetric({ slug, fallback, base }: { slug: string; fallback: string; base?: number }) {
  const { configured, loading, playsBySlug } = useContext(GameStatsContext);

  if (!configured) return fallback;
  if (loading) return "— plays";

  const plays = playsBySlug[slug];
  if (typeof plays === "number") return formatPlayCount(plays + (base ?? 0));
  return base !== undefined ? formatPlayCount(base) : "Activity unavailable";
}
