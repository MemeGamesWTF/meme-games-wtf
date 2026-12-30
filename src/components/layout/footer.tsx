import Image from "next/image";
import Link from "next/link";
import { LockIcon } from "@/components/ui/lock-icon";
import { isLockedRoute } from "@/lib/locked-routes";
import { SiteContainer } from "@/components/layout/site-container";
import { SocialBar } from "@/components/layout/social-bar";

type FooterLink = {
  label: string;
  href: string;
};

type FooterGroup = {
  title: string;
  accent: string;
  links: FooterLink[];
};

const footerGroups: FooterGroup[] = [
  {
    title: "Products",
    accent: "text-[#ff6fd8]",
    links: [
      { label: "Meme Triathlon", href: "/triathlon" },
      { label: "Mega Battle", href: "/mega-battle" },
      { label: "$WTF Legacy", href: "/wtf-legacy" },
      { label: "MemeLand", href: "/memeland" },
    ],
  },
  {
    title: "Explore",
    accent: "text-[#35d8ff]",
    links: [
      { label: "Sponsor Games", href: "/sponsor-games" },
      { label: "Leaderboard", href: "/leaderboard" },
      { label: "About MemeGames", href: "/about" },
      { label: "Roadmap", href: "/roadmap" },
    ],
  },
  {
    title: "MemeGames",
    accent: "text-[#ff9a3d]",
    links: [
      { label: "$WTF Shop", href: "/shop" },
      { label: "Partner With Us", href: "/partner" },
      { label: "Home", href: "/" },
    ],
  },
];

const footerLinkStyles =
  "inline-flex min-h-11 items-center rounded-sm text-sm font-semibold text-[#cdbef7] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35d8ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#16033e] sm:min-h-0";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-[linear-gradient(180deg,#16033e,#0b0222)] text-white">
      {/* Portal-coloured edge and pixel squares, picked up from the banner art. */}
      <div className="h-0.5 bg-[linear-gradient(90deg,transparent,#8b3dff_30%,#ff4fd8_65%,#35d8ff_90%,transparent)] shadow-[0_0_18px_rgba(255,79,216,0.7)]" aria-hidden="true" />
      <span className="absolute right-[8%] top-6 size-3 bg-[#ff4fd8]/80" aria-hidden="true" />
      <span className="absolute right-[5%] top-12 size-2 bg-[#35d8ff]/80" aria-hidden="true" />
      <SiteContainer className="pb-28 pt-10 sm:py-12">
        <div className="grid gap-10 lg:grid-cols-[1.35fr_2fr] lg:gap-16">
          <div className="max-w-sm">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-sm text-xl font-semibold tracking-tight text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label="MemeGames.wtf home"
            >
              <Image src="/logo-wordmark.webp" alt="" width={292} height={96} className="h-auto w-64 max-w-full" />
              <span className="rounded-full border border-[#35d8ff]/50 px-2 py-0.5 text-[0.6875rem] font-semibold leading-4 text-[#35d8ff]">Beta</span>
            </Link>
            <p className="mt-4 text-2xl font-semibold tracking-tight">
              Play the <span className="text-[#ff6fd8]">internet.</span>
            </p>
            <p className="mt-2 text-sm leading-6 text-[#cdbef7]">The internet happens. We turn it into games.</p>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3">
            {footerGroups.map((group) => (
              <nav key={group.title} aria-label={`${group.title} links`}>
                <h2 className={`text-xs font-semibold ${group.accent}`}>
                  {group.title}
                </h2>
                <ul className="mt-2 sm:mt-4 sm:space-y-3">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      {isLockedRoute(link.href) ? (
                        <span aria-disabled="true" title="Coming soon" className="nav-locked inline-flex items-center gap-2 text-sm font-semibold text-[#cdbef7]">
                          {link.label} <LockIcon />
                          <span className="sr-only">Coming soon</span>
                        </span>
                      ) : (
                        <Link href={link.href} className={footerLinkStyles}>
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <SocialBar />

        <div className="mt-8 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs font-semibold text-[#a996de] sm:flex-row sm:items-center sm:justify-between">
          <p>© MemeGames.wtf</p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2" aria-label="Platform details">
            <span>Free to Play</span>
            <span>Web3 Powered</span>
            <span>Built on Solana</span>
          </div>

        </div>
      </SiteContainer>
    </footer>
  );
}
