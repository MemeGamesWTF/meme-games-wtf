"use client";

import { apiFetch } from "@/lib/browser-api";
import { useCallback, useEffect, useState } from "react";
import { parseTriathlonProgress, type TriathlonProgress } from "@/lib/triathlon";

export type TriathlonProgressState = "loading" | "ready" | "unconfigured" | "error";

export function useTriathlonProgress() {
  const [data, setData] = useState<TriathlonProgress | null>(null);
  const [state, setState] = useState<TriathlonProgressState>("loading");

  const load = useCallback(async () => {
    setState("loading");
    try {
      const response = await apiFetch("/api/triathlon", { cache: "no-store" });
      const payload: unknown = await response.json();
      if (!response.ok) {
        const message = payload && typeof payload === "object" && "error" in payload
          ? String((payload as { error: unknown }).error)
          : "";
        setData(null);
        setState(message === "Backend not configured" ? "unconfigured" : "error");
        return;
      }

      const progress = parseTriathlonProgress(payload);
      if (!progress) throw new Error("Invalid Triathlon progress");
      setData(progress);
      setState("ready");
    } catch {
      setData(null);
      setState("error");
    }
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => void load());
    return () => window.cancelAnimationFrame(frame);
  }, [load]);

  return { data, state, reload: load };
}
