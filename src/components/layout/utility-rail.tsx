"use client";

import Image from "next/image";
import Link from "next/link";
import { LockIcon } from "@/components/ui/lock-icon";
import { useEffect, useState } from "react";
import { AccountButton } from "@/components/auth/account-button";
import { useCatalog } from "@/components/games/catalog-provider";
import { GameArt } from "@/components/games/game-card";
import { WalletButton } from "@/components/wallet/wallet-button";
import type { Game } from "@/data/games";
import { getLegacyClient } from "@/lib/legacy/client";

type PlayerRow = { name: string | null; count: number };

function PlayerPanel() {
  return (
    <section aria-labelledby="player-panel-title" className="premium-panel rounded-[var(--radius-panel)] p-4 text-center">
      <Image src="/mascot.webp" alt="" width={144} height={144} priority className="mx-auto mb-2 size-36 drop-shadow-[0_8px_18px_rgba(139,61,255,0.45)]" />
      <h2 id="player-panel-title" className="text-lg font-semibold tracking-tight text-foreground">
        Your player panel
      </h2>
      <p className="mt-1 text-sm leading-5 text-foreground-muted">Connect your wallet or sign in.</p>
      <div className="mt-3 grid gap-2">
        <WalletButton buttonClassName="w-full" />
        <AccountButton buttonClassName="w-full max-w-none" />
      </div>
    </section>
  );
}

function GameList({ title, games }: { title: string; games: Game[] }) {
  return (
    <section className="premium-panel rounded-[var(--radius-panel)] p-4">
      <h2 className="type-label text-foreground">{title}</h2>
      <ul className="mt-3 space-y-2">
        {games.map((game) => (
          <li key={game.id}>
            <Link href={`/games/${game.slug}`} className="group flex items-center gap-3 rounded-[var(--radius-control)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              <GameArt game={game} label={game.title.slice(0, 1)} className="size-12 shrink-0 rounded-lg" />
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-foreground">{game.title}</span>
                {game.plays ? <span className="block text-xs text-foreground-muted">{game.plays}</span> : null}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Real players from the original database. Nothing is shown when there are none.
function TopPlayers() {
  const [rows, setRows] = useState<PlayerRow[]>([]);

  useEffect(() => {
    let cancelled = false;
    void getLegacyClient()?.from("memegames_leaderboard_new2").select("*").limit(5).then(({ data, error }) => {
      if (error) console.error("Unable to load top players:", error.message);
      else if (!cancelled) setRows((data ?? []) as PlayerRow[]);
    });
    return () => { cancelled = true; };
  }, []);

  if (rows.length === 0) return null;

  return (
    <section className="premium-panel rounded-[var(--radius-panel)] p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="type-label text-foreground">Top Players</h2>
        <span aria-disabled="true" title="Coming soon" className="nav-locked inline-flex items-center gap-1.5 text-xs font-semibold text-accent-purple">View all <LockIcon /></span>
      </div>
      <ol className="mt-3 space-y-2">
        {rows.map((row, index) => (
          <li key={`${row.name}-${index}`} className="flex items-center justify-between gap-3 text-sm">
            <span className="truncate font-semibold text-foreground">#{index + 1} {row.name ?? "Anonymous"}</span>
            <span className="font-semibold tabular-nums text-foreground-muted">{row.count}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function UtilityRail() {
  const { connected, games, newGames } = useCatalog();
  const listed = (connected ? newGames : games).slice(0, 5);

  return (
    <div className="sticky top-28 space-y-3">
      <PlayerPanel />
      {listed.length > 0 ? <GameList title={connected ? "Just added" : "Jump in"} games={listed} /> : null}
      {connected ? <TopPlayers /> : null}
    </div>
  );
}
