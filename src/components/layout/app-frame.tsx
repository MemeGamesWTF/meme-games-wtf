"use client";

import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { Footer } from "@/components/layout/footer";
import { GamingSidebar } from "@/components/layout/gaming-sidebar";
import { Header } from "@/components/layout/header";
import { MobileBottomNavigation } from "@/components/layout/mobile-navigation";
import { PageShell } from "@/components/layout/page-shell";
import { SiteContainer } from "@/components/layout/site-container";
import { UtilityRail } from "@/components/layout/utility-rail";
import { isLockedRoute } from "@/lib/locked-routes";
import { WtfTicker } from "@/components/layout/wtf-ticker";

const primaryRoutes = ["/", "/triathlon", "/mega-battle", "/wtf-legacy", "/memeland", "/sponsor-games", "/leaderboard"];
const productRoutes = new Set(["/", "/triathlon", "/mega-battle", "/season", "/wtf-legacy", "/arcade", "/memeland", "/sponsor-games", "/leaderboard", "/live"]);

function hasProductShell(pathname: string) {
  return productRoutes.has(pathname) || pathname.startsWith("/games/");
}

function NavigationFeedback() {
  const pathname = usePathname();
  const [destinationPath, setDestinationPath] = useState<string | null>(null);
  const pending = destinationPath !== null && destinationPath !== pathname;

  useEffect(() => {
    document.documentElement.removeAttribute("data-navigation-pending");
    document.querySelectorAll("[data-route-pending]").forEach((element) => element.removeAttribute("data-route-pending"));
  }, [pathname]);

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!target || target.target === "_blank" || target.hasAttribute("download")) return;

      const destination = new URL(target.href, window.location.href);
      if (destination.origin !== window.location.origin || destination.pathname === window.location.pathname) return;

      setDestinationPath(destination.pathname);
      document.documentElement.setAttribute("data-navigation-pending", "true");
      target.setAttribute("data-route-pending", "true");
    }

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, []);

  return (
    <div className="navigation-progress" data-visible={pending} aria-hidden="true">
      <span />
    </div>
  );
}

export function AppFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const productShell = hasProductShell(pathname);

  useEffect(() => {
    const prefetch = () => primaryRoutes.filter((route) => !isLockedRoute(route)).forEach((route) => router.prefetch(route));

    if ("requestIdleCallback" in window) {
      const idleId = window.requestIdleCallback(prefetch, { timeout: 2_000 });
      return () => window.cancelIdleCallback(idleId);
    }

    prefetch();
  }, [router]);

  if (pathname.startsWith("/admin")) {
    return <>{children}</>;
  }

  return (
    <>
      <div className="site-top-chrome">
        <WtfTicker />
        <Header />
        <NavigationFeedback />
      </div>
      {productShell ? (
        <div className="min-h-screen bg-transparent py-6 sm:py-8">
          <SiteContainer>
            <PageShell sidebar={<Suspense><GamingSidebar /></Suspense>} rightRail={pathname === "/" ? <UtilityRail /> : undefined}>
              <div key={pathname} className="route-content-enter">
                {children}
              </div>
            </PageShell>
          </SiteContainer>
        </div>
      ) : children}
      <Footer />
      <MobileBottomNavigation />
    </>
  );
}
