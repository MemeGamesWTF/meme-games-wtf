import { ButtonLink } from "@/components/ui/button";
import { getLegacyClient } from "@/lib/legacy/client";

type PlayerRow = { name: string | null; count: number };

export async function LegacyLeaderboard() {
  const result = await getLegacyClient()?.from("memegames_leaderboard_new2").select("*");
  if (result?.error) console.error("Unable to load the leaderboard:", result.error.message);
  const rows = (result?.data ?? []) as PlayerRow[];

  return (
    <div className="space-y-8">
      <h1 className="type-page-heading text-foreground">Leaderboard</h1>
      {result?.error ? (
        <p className="premium-panel rounded-[var(--radius-panel)] p-7 text-center text-foreground-muted" role="status">Unable to load the leaderboard.</p>
      ) : rows.length === 0 ? (
        <p className="premium-panel rounded-[var(--radius-panel)] p-7 text-center text-foreground-muted">No rankings yet.</p>
      ) : (
        <ol className="premium-panel divide-y divide-border rounded-[var(--radius-panel)] px-5">
          {rows.map((row, index) => (
            <li key={`${row.name}-${index}`} className="flex items-center justify-between gap-4 py-4">
              <span className="truncate font-semibold text-foreground">#{index + 1} {row.name ?? "Anonymous"}</span>
              <span className="font-semibold tabular-nums text-foreground">{row.count}</span>
            </li>
          ))}
        </ol>
      )}
      <ButtonLink href="/wtf-legacy" size="lg">Play &amp; Climb</ButtonLink>
    </div>
  );
}
