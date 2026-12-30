"use client";

import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { useCatalog, useCatalogIsFresh } from "@/components/games/catalog-provider";
import { LegacyGameDetail } from "@/components/games/legacy-game-detail";
import { SiteContainer } from "@/components/layout/site-container";
import { ButtonLink } from "@/components/ui/button";

const plain = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "");

function oldGameName(pathname: string) {
  const name = pathname.match(/^\/(?:game|game-leaderboard\/[^/]+)\/([^/]+?)\/?$/)?.[1];
  if (!name) return undefined;
  try {
    return plain(decodeURIComponent(name));
  } catch {
    return plain(name);
  }
}

function Lost() {
  return (
      <main className="route-content-enter flex min-h-[calc(100svh-4rem)] items-center py-12 sm:py-16">
        <SiteContainer>
          <section className="premium-panel relative mx-auto max-w-3xl overflow-hidden rounded-[var(--radius-feature)] px-6 py-16 text-center sm:px-10 sm:py-20">
            <div className="hero-art-grid absolute inset-0 opacity-40" aria-hidden="true" />
            <div className="relative">
              <p className="text-7xl font-semibold tracking-[-0.06em] text-accent-purple sm:text-8xl">404</p>
              <h1 className="mt-4 text-3xl font-semibold tracking-[-0.035em] text-foreground sm:text-5xl">
                Lost in the Internet.
              </h1>
              <p className="mx-auto mt-4 max-w-lg text-base leading-7 text-foreground-muted">
                This page slipped out of the feed. $WTF Legacy is still online.
              </p>
              <ButtonLink href="/wtf-legacy" size="lg" className="mt-8">
                Back to $WTF Legacy
              </ButtonLink>
            </div>
          </section>
        </SiteContainer>
      </main>
  );
}

export default function NotFound() {
  const { games, connected } = useCatalog();
  const fresh = useCatalogIsFresh();
  const pathname = usePathname();
  const slug = pathname.match(/^\/games\/([^/]+?)\/?$/)?.[1];
  const oldName = oldGameName(pathname);
  const moved = oldName && connected
    ? games.find((item) => plain(item.legacy?.name ?? item.title) === oldName || plain(item.slug) === oldName)
    : undefined;

  const target = moved ? `/games/${moved.slug}` : undefined;

  useEffect(() => {
    if (target) window.location.replace(target);
  }, [target]);
  // 404.html is built without an address, so match it first and look at the address after.
  const inBrowser = useSyncExternalStore(() => () => {}, () => true, () => false);
  if (!inBrowser) return <div className="min-h-[60svh]" />;
  if (oldName && (target || !fresh)) return <p className="p-12 text-center text-foreground-muted" role="status">Loading game...</p>;
  if (!slug) return <Lost />;

  const game = connected ? games.find((item) => item.slug === slug) : undefined;
  if (game) {
    const others = games.filter((item) => item.slug !== game.slug && item.legacy?.url);
    return <LegacyGameDetail key={game.slug} game={game} relatedGames={others.slice(0, 6)} />;
  }
  return fresh ? <Lost /> : <p className="p-12 text-center text-foreground-muted" role="status">Loading game...</p>;
}
