import Link from "next/link";
import type { ReactNode } from "react";
import { AppIcon, type AppIconName } from "@/components/ui/app-icon";
import { SiteContainer } from "@/components/layout/site-container";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { SymbolIcon } from "@/components/ui/symbol-icon";

const infoIcons: Record<string, AppIconName> = {
  "🏆": "trophy",
  "⚔": "swords",
  "⚔️": "swords",
  "👑": "crown",
  "🎮": "gamepad",
  "🌐": "globe",
  "⚡": "bolt",
  "🚀": "sparkles",
  "🛒": "shop",
  "📊": "leaderboard",
};

type Accent = "purple" | "cyan" | "lime" | "pink";

type Action = {
  label: string;
  href: string;
};

const accentStyles: Record<Accent, { badge: "purple" | "cyan" | "lime" | "pink"; glow: string; border: string; text: string }> = {
  purple: { badge: "purple", glow: "bg-accent-purple/20", border: "border-accent-purple/45", text: "text-accent-purple" },
  cyan: { badge: "cyan", glow: "bg-accent-cyan/20", border: "border-accent-cyan/45", text: "text-accent-cyan" },
  lime: { badge: "lime", glow: "bg-accent-lime/20", border: "border-accent-lime/45", text: "text-accent-lime" },
  pink: { badge: "pink", glow: "bg-accent-pink/20", border: "border-accent-pink/45", text: "text-accent-pink" },
};

export function PublicPageFrame({ children }: { children: ReactNode }) {
  return (
    <main className="route-content-enter min-h-screen bg-transparent py-6 sm:py-8">
      <SiteContainer>
        <div className="mx-auto max-w-7xl space-y-12 sm:space-y-16">{children}</div>
      </SiteContainer>
    </main>
  );
}

type PublicHeroProps = {
  eyebrow: string;
  title: string;
  description: string;
  symbol: string;
  accent?: Accent;
  status?: string;
  primary?: Action;
  secondary?: Action;
};

export function PublicHero({ eyebrow, title, description, symbol, accent = "purple", status, primary, secondary }: PublicHeroProps) {
  const styles = accentStyles[accent];

  return (
    <section className="premium-panel relative overflow-hidden rounded-[var(--radius-feature)] p-6 sm:p-8 lg:p-10" aria-labelledby="public-page-title">
      <div className="hero-art-grid absolute inset-0 opacity-50" aria-hidden="true" />
      <div className={`absolute -right-24 -top-24 size-64 rounded-full blur-2xl ${styles.glow}`} aria-hidden="true" />
      <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(17rem,0.8fr)] lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant={styles.badge}>{eyebrow}</Badge>
            {status ? <Badge variant="default">{status}</Badge> : null}
          </div>
          <h1 id="public-page-title" className="mt-6 whitespace-pre-line text-4xl font-semibold leading-[0.94] tracking-[-0.045em] text-foreground sm:text-6xl lg:text-7xl">{title}</h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-foreground-muted sm:text-lg">{description}</p>
          {primary || secondary ? (
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              {primary ? <ButtonLink href={primary.href} size="lg">{primary.label}</ButtonLink> : null}
              {secondary ? <ButtonLink href={secondary.href} variant="outline" size="lg">{secondary.label}</ButtonLink> : null}
            </div>
          ) : null}
        </div>

        <div className={`relative min-h-60 overflow-hidden rounded-[var(--radius-panel)] border bg-background/30 ${styles.border}`} role="img" aria-label={`${eyebrow} abstract artwork`}>
          <div className="hero-art-grid absolute inset-0 opacity-70" aria-hidden="true" />
          <div className={`absolute left-1/2 top-1/2 size-44 -translate-x-1/2 -translate-y-1/2 rotate-12 rounded-[2.5rem] border bg-surface/30 ${styles.border}`} aria-hidden="true" />
          <div className={`absolute left-1/2 top-1/2 size-32 -translate-x-1/2 -translate-y-1/2 rounded-full border ${styles.border}`} aria-hidden="true" />
          <div className={`absolute left-1/2 top-1/2 flex size-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[var(--radius-card)] border bg-surface/80 text-5xl shadow-2xl ${styles.border}`} aria-hidden="true"><SymbolIcon symbol={symbol} size={44} /></div>
          <span className={`absolute left-[16%] top-[20%] text-2xl ${styles.text}`} aria-hidden="true">✦</span>
          <span className="absolute bottom-[19%] right-[15%] text-xl text-accent-cyan" aria-hidden="true">◆</span>
        </div>
      </div>
    </section>
  );
}

type InfoCardProps = {
  symbol: string;
  title: string;
  description: string;
  href?: string;
  eyebrow?: string;
};

export function InfoCard({ symbol, title, description, href, eyebrow }: InfoCardProps) {
  const icon = infoIcons[symbol];
  const card = (
    <>
      <div className="flex items-start justify-between gap-4">
        <span className="icon-tile size-11 rounded-[var(--radius-control)] text-accent-purple" aria-hidden="true">{icon ? <AppIcon name={icon} size={22} /> : <SymbolIcon symbol={symbol} size={22} />}</span>
        {href ? <AppIcon name="external" size={18} className="text-accent-purple transition-transform duration-[var(--motion-standard)] group-hover:translate-x-0.5 motion-reduce:transition-none" /> : null}
      </div>
      {eyebrow ? <p className="mt-5 text-xs font-semibold text-accent-purple">{eyebrow}</p> : null}
      <h3 className={`${eyebrow ? "mt-1.5" : "mt-5"} text-lg font-semibold  tracking-tight text-foreground`}>{title}</h3>
      <p className="mt-2 text-sm leading-6 text-foreground-muted">{description}</p>
    </>
  );

  if (href) {
    return (
      <Link href={href} className="interactive-card group premium-panel-soft block rounded-[var(--radius-card)] p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary motion-reduce:transform-none">
        {card}
      </Link>
    );
  }

  return <article className="premium-panel-soft rounded-[var(--radius-card)] p-5">{card}</article>;
}
