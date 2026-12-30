"use client";

import Image from "next/image";
import Link from "next/link";
import { LockIcon } from "@/components/ui/lock-icon";
import { isLockedRoute } from "@/lib/locked-routes";
import { usePathname } from "next/navigation";
import { AccountButton } from "@/components/auth/account-button";
import { SiteContainer } from "@/components/layout/site-container";
import { MobileMenu } from "@/components/layout/mobile-navigation";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { ButtonLink } from "@/components/ui/button";
import { WalletButton } from "@/components/wallet/wallet-button";

const navigationItems = [
  { label: "Arcade", href: "/arcade" },
  { label: "Live", href: "/live" },
  { label: "Season", href: "/season" },
  { label: "Create", href: "/create" },
  { label: "Launchpad", href: "/launchpad" },
  { label: "Leaderboard", href: "/leaderboard" },
];

const arcadePaths = new Set(["/", "/arcade", "/wtf-legacy"]);

export function Header({ activeItem }: { activeItem?: string }) {
  const pathname = usePathname();
  const routeActiveItem = arcadePaths.has(pathname) || pathname.startsWith("/games/")
    ? "Arcade"
    : navigationItems.find((item) => item.href === pathname)?.label;
  const resolvedActiveItem = routeActiveItem ?? activeItem;

  return (
    <header className="relative border-b border-border bg-background/95 backdrop-blur-md">
      <SiteContainer className="flex h-16 items-center gap-3">
        <Link href="/" className="flex shrink-0 items-center gap-1.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" aria-label="MemeGames.wtf home">
          <Image src="/logo-wordmark.webp" alt="" width={146} height={48} priority className="h-10 w-auto sm:h-12" />
          <span className="rounded-full border border-accent-cyan/50 px-2 py-0.5 text-[0.6875rem] font-semibold leading-4 text-accent-cyan">Beta</span>
        </Link>

        <nav className="ml-2 hidden items-center rounded-full border border-border bg-surface/70 p-1 xl:flex" aria-label="Primary navigation">
          {navigationItems.map((item) => {
            const active = item.label === resolvedActiveItem;
            if (isLockedRoute(item.href)) {
              return (
                <span
                  key={item.label}
                  aria-disabled="true"
                  title="Coming soon"
                  className="nav-locked inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm font-semibold text-foreground-muted 2xl:px-3.5"
                >
                  {item.label} <LockIcon />
                  <span className="sr-only">Coming soon</span>
                </span>
              );
            }
            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-2.5 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary 2xl:px-3.5 ${active ? "bg-primary text-white" : "text-foreground-muted hover:text-foreground"}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <Link href="/arcade" aria-label="Search games" title="Search games" className="hidden size-9 place-items-center rounded-full border border-border text-foreground-muted hover:text-foreground sm:grid xl:hidden 2xl:grid">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
          </Link>
          <div className="hidden xl:block"><WalletButton /></div>
          <div className="hidden xl:block"><AccountButton /></div>
          <ButtonLink href="/arcade" size="sm" className="h-11 px-3 lg:h-9 lg:px-3.5">Play Now</ButtonLink>
          <div className="hidden md:block"><ThemeToggle /></div>
          <div className="xl:hidden"><MobileMenu activeItem={resolvedActiveItem} /></div>
        </div>
      </SiteContainer>
    </header>
  );
}
