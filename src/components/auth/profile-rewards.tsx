"use client";

import { apiFetch } from "@/lib/browser-api";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { parseRewardEntitlements, type RewardEntitlement } from "@/lib/competitions";

export function ProfileRewards() {
  const [rewards, setRewards] = useState<RewardEntitlement[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const controller = new AbortController();
    void apiFetch("/api/rewards", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Rewards unavailable");
        const parsed = parseRewardEntitlements(await response.json());
        if (!parsed) throw new Error("Invalid rewards response");
        setRewards(parsed);
        setState("ready");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setState("error");
      });
    return () => controller.abort();
  }, []);

  return (
    <section className="premium-panel rounded-[var(--radius-panel)] p-5 sm:p-7" aria-labelledby="profile-rewards-title" aria-busy={state === "loading"}>
      <p className="type-label text-accent-lime">Official competition records</p>
      <h2 id="profile-rewards-title" className="mt-2 text-2xl font-semibold text-foreground">Rewards</h2>
      {state === "loading" ? <p className="mt-4 text-sm text-foreground-muted" role="status">Loading reward records…</p> : null}
      {state === "error" ? <p className="mt-4 text-sm text-foreground-muted">Reward records are unavailable right now.</p> : null}
      {state === "ready" && rewards.length === 0 ? <p className="mt-4 text-sm text-foreground-muted">No settled competition rewards yet.</p> : null}
      {rewards.length > 0 ? (
        <ul className="mt-5 grid gap-3 md:grid-cols-2">
          {rewards.map((reward) => (
            <li key={reward.id} className="rounded-[var(--radius-card)] border border-border bg-surface-elevated p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-foreground">{reward.competitionName}</p>
                  <p className="mt-1 text-sm font-semibold text-foreground-muted">Final placement #{reward.placement}</p>
                </div>
                <Badge variant={reward.status === "approved" ? "lime" : "purple"}>
                  {reward.status === "approved" ? "Confirmed" : reward.status === "pending" ? "Pending" : reward.status}
                </Badge>
              </div>
              <p className="mt-4 text-sm font-semibold text-accent-purple">{reward.rewardLabel}</p>
              <p className="mt-1 text-xs leading-5 text-foreground-muted">Entitlement record only. No automatic payout or claim transaction.</p>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
