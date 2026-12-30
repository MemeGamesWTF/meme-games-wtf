"use client";

import Link from "next/link";
import { LockIcon } from "@/components/ui/lock-icon";
import { isLockedRoute } from "@/lib/locked-routes";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { MobileAccountPanel } from "@/components/auth/account-button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { AppIcon, type AppIconName } from "@/components/ui/app-icon";
import { Button } from "@/components/ui/button";
import { WalletButton } from "@/components/wallet/wallet-button";

type NavigationLink = {
  label: string;
  href: string;
  icon: AppIconName;
  accent?: string;
};

type NavigationGroup = {
  title: string;
  links: NavigationLink[];
};

const navigationGroups: NavigationGroup[] = [
  {
    title: "Main",
    links: [
      { label: "Home", href: "/", icon: "home" },
      { label: "Arcade", href: "/arcade", icon: "gamepad" },
      { label: "Live", href: "/live", icon: "bolt" },
      { label: "Season", href: "/season", icon: "swords" },
      { label: "Create", href: "/create", icon: "sparkles" },
      { label: "Launchpad", href: "/launchpad", icon: "flame" },
      { label: "About Us", href: "/about", icon: "info" },
      { label: "Roadmap", href: "/roadmap", icon: "map" },
      { label: "Shop", href: "/shop", icon: "shop" },
      { label: "Partner With Us", href: "/partner", icon: "handshake" },
    ],
  },
  {
    title: "Gaming / Product",
    links: [
      { label: "Meme Triathlon", href: "/triathlon", icon: "trophy", accent: "product-accent-triathlon" },
      { label: "Mega Battle", href: "/mega-battle", icon: "swords", accent: "product-accent-battle" },
      { label: "$WTF Legacy", href: "/wtf-legacy", icon: "crown", accent: "product-accent-legacy" },
      { label: "MemeLand", href: "/memeland", icon: "globe", accent: "product-accent-memeland" },
      { label: "Sponsor Games", href: "/sponsor-games", icon: "gamepad", accent: "product-accent-sponsor" },
      { label: "Leaderboard", href: "/leaderboard", icon: "leaderboard", accent: "product-accent-leaderboard" },
    ],
  },
];

const bottomNavigation = [
  { label: "Home", href: "/", icon: "home" as const, accent: "product-accent-home" },
  { label: "Triathlon", href: "/triathlon", icon: "trophy" as const, accent: "product-accent-triathlon" },
  { label: "Battle", href: "/mega-battle", icon: "swords" as const, accent: "product-accent-battle" },
  { label: "Legacy", href: "/wtf-legacy", icon: "crown" as const, accent: "product-accent-legacy" },
  { label: "Ranks", href: "/leaderboard", icon: "leaderboard" as const, accent: "product-accent-leaderboard" },
];

const routeAliases: Record<string, string> = {
  "/arcade": "$WTF Legacy",
  "/season": "Mega Battle",
};

const bottomRouteAliases: Record<string, string> = {
  "/arcade": "Legacy",
  "/season": "Battle",
};

const drawerLinkStyles =
  "nav-item-modern flex min-h-[3.75rem] cursor-pointer items-center gap-3 rounded-[var(--radius-control)] border border-transparent px-2.5 text-sm font-semibold text-foreground-muted active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary motion-reduce:transform-none";

export function MobileMenu({ activeItem }: { activeItem?: string }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isRendered, setIsRendered] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const openFrameRef = useRef<number | null>(null);
  const routeCloseFrameRef = useRef<number | null>(null);
  const previousPathnameRef = useRef(pathname);
  const routeActiveItem = navigationGroups
    .flatMap((group) => group.links)
    .find((item) => item.href === pathname)?.label ?? routeAliases[pathname];
  const resolvedActiveItem = routeActiveItem ?? activeItem;

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    const triggerElement = triggerRef.current;
    const focusFrame = window.requestAnimationFrame(() => {
      closeRef.current?.focus();
    });

    document.body.style.overflow = "hidden";

    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
        return;
      }

      if (event.key !== "Tab" || !panelRef.current) {
        return;
      }

      const focusableElements = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (!firstElement || !lastElement) {
        return;
      }

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      triggerElement?.focus();
    };
  }, [isOpen]);

  useEffect(() => {
    if (previousPathnameRef.current === pathname) {
      return;
    }

    previousPathnameRef.current = pathname;
    if (openFrameRef.current !== null) {
      window.cancelAnimationFrame(openFrameRef.current);
      openFrameRef.current = null;
    }

    routeCloseFrameRef.current = window.requestAnimationFrame(() => {
      routeCloseFrameRef.current = null;
      setIsOpen(false);
    });

    return () => {
      if (routeCloseFrameRef.current !== null) {
        window.cancelAnimationFrame(routeCloseFrameRef.current);
        routeCloseFrameRef.current = null;
      }
    };
  }, [pathname]);

  useEffect(() => () => {
    if (openFrameRef.current !== null) {
      window.cancelAnimationFrame(openFrameRef.current);
    }
    if (routeCloseFrameRef.current !== null) {
      window.cancelAnimationFrame(routeCloseFrameRef.current);
    }
  }, []);

  function openMenu() {
    if (openFrameRef.current !== null) {
      window.cancelAnimationFrame(openFrameRef.current);
    }
    setIsRendered(true);
    openFrameRef.current = window.requestAnimationFrame(() => {
      openFrameRef.current = null;
      setIsOpen(true);
    });
  }

  function closeMenu() {
    if (openFrameRef.current !== null) {
      window.cancelAnimationFrame(openFrameRef.current);
      openFrameRef.current = null;
    }
    setIsOpen(false);
  }

  function handleLinkKeyDown(event: KeyboardEvent<HTMLAnchorElement>) {
    if (event.key === "Enter" || event.key === " ") {
      closeMenu();
    }
  }

  return (
    <>
      <Button
        ref={triggerRef}
        variant="ghost"
        size="sm"
        className="size-11 px-0"
        onClick={openMenu}
        aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={isOpen}
        aria-controls="mobile-navigation"
      >
        <AppIcon name="menu" size={22} />
      </Button>

      {isRendered
        ? createPortal(
            <div
              aria-hidden={!isOpen}
              inert={!isOpen}
              className={`fixed inset-0 z-[100] xl:hidden ${isOpen ? "pointer-events-auto" : "pointer-events-none"}`}
            >
              <button
                type="button"
                className={`absolute inset-0 bg-background/75 backdrop-blur-sm transition-opacity duration-[240ms] [transition-timing-function:var(--ease-premium)] motion-reduce:transition-none ${isOpen ? "opacity-100" : "opacity-0"}`}
                onClick={closeMenu}
                aria-label="Close navigation menu"
                tabIndex={-1}
              />

              <div
                ref={panelRef}
                id="mobile-navigation"
                role="dialog"
                aria-modal="true"
                aria-labelledby="mobile-navigation-title"
                className={`absolute inset-y-0 right-0 flex w-full max-w-sm flex-col overflow-y-auto border-l border-primary/20 bg-[linear-gradient(180deg,var(--surface-elevated),var(--surface)_24%)] shadow-[0_0_60px_rgba(3,6,15,0.55)] transition-[opacity,transform] duration-[260ms] [transition-timing-function:var(--ease-premium)] motion-reduce:transition-none ${isOpen ? "translate-x-0 opacity-100" : "translate-x-full opacity-0"}`}
              >
                <div className="sticky top-0 z-10 flex min-h-16 items-center justify-between gap-4 border-b border-border bg-surface/95 px-5 backdrop-blur-md">
                  <div>
                    <p className="flex items-center gap-2 text-lg font-semibold tracking-tight text-foreground">
                      <span>
                        MemeGames
                        <span className="text-[0.82em] text-accent-purple">.wtf</span>
                      </span>
                      <span className="rounded-full border border-accent-cyan/50 px-2 py-0.5 text-[0.6875rem] font-semibold leading-4 text-accent-cyan">Beta</span>
                    </p>
                    <h2 id="mobile-navigation-title" className="sr-only">
                      Mobile navigation
                    </h2>
                  </div>

                  <Button
                    ref={closeRef}
                    variant="ghost"
                    size="sm"
                    className="size-11 border border-border/80 px-0 hover:border-primary/55 hover:shadow-[var(--glow-purple)]"
                    onClick={closeMenu}
                    aria-label="Close navigation menu"
                  >
                    <AppIcon name="x" size={21} />
                  </Button>
                </div>

                <div className="space-y-8 px-5 py-6">
                  <nav aria-label="Mobile main navigation">
                    <p className="type-label text-accent-purple">Main</p>
                    <ul className="mt-2 grid grid-cols-2 gap-1">
                      {navigationGroups[0].links.map((link) => (
                        <li key={link.label}>
                          {isLockedRoute(link.href) ? (
                            <span aria-disabled="true" title="Coming soon" className={`${drawerLinkStyles} nav-locked`}>
                              <span className="icon-tile main-nav-icon size-11 rounded-[var(--radius-control)]" aria-hidden="true">
                                <AppIcon name={link.icon} size={20} />
                              </span>
                              <span className="min-w-0 flex-1">{link.label}</span>
                              <LockIcon className="text-sm" />
                              <span className="sr-only">Coming soon</span>
                            </span>
                          ) : (
                          <Link
                            href={link.href}
                            data-active={link.label === resolvedActiveItem}
                            className={drawerLinkStyles}
                            aria-current={link.label === resolvedActiveItem ? "page" : undefined}
                            onClick={closeMenu}
                            onKeyDown={handleLinkKeyDown}
                          >
                            <span className="icon-tile main-nav-icon size-11 rounded-[var(--radius-control)]" aria-hidden="true">
                              <AppIcon name={link.icon} size={20} />
                            </span>
                            <span className="min-w-0">{link.label}</span>
                          </Link>
                          )}
                        </li>
                      ))}
                    </ul>
                  </nav>

                  <section aria-labelledby="mobile-wallet-title">
                    <p
                      id="mobile-wallet-title"
                      className="type-label text-accent-purple"
                    >
                      Wallet
                    </p>
                    <div className="premium-panel-soft mt-3 rounded-[var(--radius-card)] p-3">
                      <WalletButton />
                    </div>
                  </section>

                  <section aria-labelledby="mobile-account-title">
                    <p
                      id="mobile-account-title"
                      className="type-label text-accent-purple"
                    >
                      Account
                    </p>
                    <div className="mt-3">
                      <MobileAccountPanel />
                    </div>
                  </section>

                  {navigationGroups.slice(1).map((group) => (
                    <nav key={group.title} aria-label={`Mobile ${group.title} navigation`}>
                      <p className="type-label text-accent-purple">
                        {group.title}
                      </p>
                      <ul className="mt-2 grid grid-cols-2 gap-1">
                        {group.links.map((link) => (
                          <li key={link.label}>
                            {isLockedRoute(link.href) ? (
                              <span
                                aria-disabled="true"
                                title="Coming soon"
                                className={`${drawerLinkStyles} nav-locked product-nav-item ${link.accent ?? "product-accent-home"}`}
                              >
                                <span className="icon-tile product-nav-icon size-11 rounded-[var(--radius-control)]" aria-hidden="true">
                                  <AppIcon name={link.icon} size={21} />
                                </span>
                                <span className="min-w-0 flex-1">{link.label}</span>
                                <LockIcon className="text-sm" />
                                <span className="sr-only">Coming soon</span>
                              </span>
                            ) : (
                            <Link
                              href={link.href}
                              data-active={link.label === resolvedActiveItem}
                              className={`${drawerLinkStyles} product-nav-item ${link.accent ?? "product-accent-home"}`}
                              aria-current={link.label === resolvedActiveItem ? "page" : undefined}
                              onClick={closeMenu}
                              onKeyDown={handleLinkKeyDown}
                            >
                              <span className="icon-tile product-nav-icon size-11 rounded-[var(--radius-control)]" aria-hidden="true">
                                <AppIcon name={link.icon} size={21} />
                              </span>
                              <span className="min-w-0">{link.label}</span>
                            </Link>
                            )}
                          </li>
                        ))}
                      </ul>
                    </nav>
                  ))}

                  <div className="border-t border-border pt-5">
                    <p className="type-label text-accent-purple">Theme</p>
                    <div className="mt-2 [&_button]:min-h-11">
                      <ThemeToggle />
                    </div>
                  </div>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}

export function MobileBottomNavigation({
  activeItem,
}: {
  activeItem?: string;
}) {
  const pathname = usePathname();
  const routeActiveItem = bottomNavigation.find(
    (item) => item.href === pathname,
  )?.label ?? bottomRouteAliases[pathname];
  const resolvedActiveItem = routeActiveItem ?? activeItem;

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-primary/20 bg-[color-mix(in_srgb,var(--surface)_92%,transparent)] pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-1 shadow-[0_-14px_34px_rgba(3,6,15,0.32)] backdrop-blur-xl md:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5 px-2">
        {bottomNavigation.map((item) => (
          <li key={item.label}>
            {isLockedRoute(item.href) ? (
              <span
                aria-disabled="true"
                title="Coming soon"
                className="nav-locked flex min-h-14 flex-col items-center justify-center gap-0.5 text-[0.62rem] font-semibold "
              >
                <span className="grid size-6 place-items-center" aria-hidden="true">
                  <AppIcon name={item.icon} size={21} />
                </span>
                <span className="flex items-center gap-1">{item.label} <LockIcon className="text-[0.7rem]" /></span>
                <span className="sr-only">Coming soon</span>
              </span>
            ) : (
            <Link
              href={item.href}
              aria-current={item.label === resolvedActiveItem ? "page" : undefined}
              data-active={item.label === resolvedActiveItem}
              className={`bottom-nav-item product-quick-nav ${item.accent} flex min-h-14 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[var(--radius-control)] text-[0.62rem] font-semibold   focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary motion-reduce:transform-none`}
            >
              <span className="bottom-nav-icon grid size-6 place-items-center" aria-hidden="true">
                <AppIcon name={item.icon} size={21} />
              </span>
              <span>{item.label}</span>
            </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
