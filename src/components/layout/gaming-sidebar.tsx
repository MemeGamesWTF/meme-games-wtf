"use client";

import Link from "next/link";
import { LockIcon } from "@/components/ui/lock-icon";
import { isLockedRoute } from "@/lib/locked-routes";
import { usePathname, useSearchParams } from "next/navigation";
import { useCatalog } from "@/components/games/catalog-provider";
import { AppIcon, type AppIconName } from "@/components/ui/app-icon";

type SidebarItem = { label: string; href: string; icon: AppIconName; color: string };

const typeIcons: Record<string, { icon: AppIconName; color: string }> = {
  classic: { icon: "gamepad", color: "text-accent-cyan" },
  elon: { icon: "bolt", color: "text-warning" },
  brainrot: { icon: "sparkles", color: "text-accent-pink" },
  physics: { icon: "target", color: "text-accent-lime" },
};

const moreItems: SidebarItem[] = [
  { label: "Meme Triathlon", href: "/triathlon", icon: "trophy", color: "text-warning" },
  { label: "Mega Battle", href: "/mega-battle", icon: "swords", color: "text-accent-pink" },
  { label: "MemeLand", href: "/memeland", icon: "globe", color: "text-accent-cyan" },
  { label: "Sponsor Games", href: "/sponsor-games", icon: "handshake", color: "text-accent-lime" },
];

const companyItems: SidebarItem[] = [
  { label: "About Us", href: "/about", icon: "info", color: "text-accent-cyan" },
  { label: "Roadmap", href: "/roadmap", icon: "map", color: "text-accent-purple" },
  { label: "Shop", href: "/shop", icon: "shop", color: "text-accent-pink" },
  { label: "Partner With Us", href: "/partner", icon: "handshake", color: "text-accent-lime" },
];

function SidebarLink({ item, active }: { item: SidebarItem; active: boolean }) {
  if (isLockedRoute(item.href)) {
    return (
      <span
        aria-disabled="true"
        title="Coming soon"
        className="nav-locked flex min-h-10 items-center gap-3 rounded-[var(--radius-control)] border border-transparent px-3 text-sm font-semibold text-foreground-muted"
      >
        <AppIcon name={item.icon} size={18} className={`shrink-0 ${item.color}`} />
        <span className="min-w-0 flex-1">{item.label}</span>
        <LockIcon className="text-sm" />
        <span className="sr-only">Coming soon</span>
      </span>
    );
  }

  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={`flex min-h-10 items-center gap-3 rounded-[var(--radius-control)] border px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${active ? "border-primary/60 bg-primary/20 text-foreground" : "border-transparent text-foreground-muted hover:bg-surface-elevated hover:text-foreground"}`}
    >
      <AppIcon name={item.icon} size={18} className={`shrink-0 ${item.color}`} />
      {item.label}
    </Link>
  );
}

export function GamingSidebar() {
  const pathname = usePathname();
  const category = useSearchParams().get("category");
  const { games, connected } = useCatalog();
  // Categories are the types actually present in the games table.
  const types = [...new Set(games.map((game) => game.category))].filter((type) => type !== "Meme Game").sort();

  const browseItems: SidebarItem[] = [
    { label: "All Games", href: "/arcade", icon: "home", color: "text-accent-purple" },
    ...(connected ? [{ label: "Trending", href: "/arcade?category=trending", icon: "flame" as const, color: "text-warning" }] : []),
    ...types.map((type) => ({
      label: type,
      href: `/arcade?category=${encodeURIComponent(type.toLowerCase())}`,
      ...(typeIcons[type.toLowerCase()] ?? { icon: "gamepad" as const, color: "text-accent-cyan" }),
    })),
    ...(connected ? [{ label: "New Drops", href: "/arcade?category=new", icon: "star" as const, color: "text-accent-cyan" }] : []),
    { label: "Leaderboard", href: "/leaderboard", icon: "leaderboard", color: "text-warning" },
  ];

  const current = category && pathname === "/arcade"
    ? `/arcade?category=${encodeURIComponent(category)}`
    : pathname === "/" ? "/arcade" : pathname;

  return (
    <div className="sticky top-28 flex max-h-[calc(100svh-8rem)] flex-col gap-3">
      <nav aria-label="Browse games" className="premium-panel min-h-0 space-y-1 overflow-y-auto overscroll-contain rounded-[var(--radius-panel)] p-2">
        {browseItems.map((item) => <SidebarLink key={item.label} item={item} active={item.href === current} />)}
        <hr className="!my-2 border-border" />
        {moreItems.map((item) => <SidebarLink key={item.label} item={item} active={item.href === current} />)}
        <hr className="!my-2 border-border" />
        {companyItems.map((item) => <SidebarLink key={item.label} item={item} active={item.href === current} />)}
      </nav>
      <p className="premium-panel shrink-0 rounded-[var(--radius-panel)] p-4 text-center text-sm font-semibold text-foreground-muted">
        Built on <span className="bg-gradient-to-r from-[#14c981] to-[#9945ff] bg-clip-text font-semibold text-transparent">Solana</span>
      </p>
    </div>
  );
}
