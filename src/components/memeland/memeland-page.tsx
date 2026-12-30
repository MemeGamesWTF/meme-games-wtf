import { GameSlider } from "@/components/games/game-slider";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Game } from "@/data/games";
import { SymbolIcon } from "@/components/ui/symbol-icon";

const destinations = [
  { symbol: "🎮", title: "Arcade District", copy: "A place for games and challenges.", accent: "border-accent-pink/35 bg-accent-pink/8 text-accent-pink" },
  { symbol: "⚔️", title: "Battle Arena", copy: "Where MemeGames competitions come alive.", accent: "border-accent-cyan/35 bg-accent-cyan/8 text-accent-cyan" },
  { symbol: "🌀", title: "Chaos Zone", copy: "Internet culture, strange moments and experimental experiences.", accent: "border-accent-purple/35 bg-accent-purple/8 text-accent-purple" },
  { symbol: "🌟", title: "Creator Corner", copy: "A future space for community-created experiences.", accent: "border-accent-lime/35 bg-accent-lime/8 text-accent-lime" },
] as const;

const worldActions = [
  { title: "Play", copy: "Discover games and experiences.", symbol: "▶" },
  { title: "Explore", copy: "Move through different MemeLand destinations.", symbol: "⌁" },
  { title: "Compete", copy: "Join challenges, battles and events.", symbol: "⚔" },
  { title: "Discover", copy: "Find new characters, moments and surprises.", symbol: "✦" },
] as const;

const featuredExperiences: Game[] = [
  { id: "memeland-chaos-district", slug: "chaos-district", title: "Chaos District", category: "World Event", description: "A fictional MemeLand world experience.", plays: "Preview", badge: "New", accent: "pink", artStyle: "burst" },
  { id: "memeland-npc-rush", slug: "npc-rush", title: "NPC Rush", category: "Quick Play", description: "A fictional MemeLand world experience.", plays: "Preview", badge: "New", accent: "cyan", artStyle: "track" },
  { id: "memeland-after-dark", slug: "internet-after-dark", title: "Internet After Dark", category: "Discovery", description: "A fictional MemeLand world experience.", plays: "Preview", badge: "Original", accent: "purple", artStyle: "orbit" },
  { id: "memeland-city-run", slug: "meme-city-run", title: "Meme City Run", category: "World Runner", description: "A fictional MemeLand world experience.", plays: "Preview", badge: "Challenge", accent: "lime", artStyle: "track" },
  { id: "memeland-glitch-world", slug: "glitch-world", title: "Glitch World", category: "Experimental", description: "A fictional MemeLand world experience.", plays: "Preview", badge: "New", accent: "cyan", artStyle: "stack" },
  { id: "memeland-brainrot-boulevard", slug: "brainrot-boulevard", title: "Brainrot Boulevard", category: "Internet Chaos", description: "A fictional MemeLand world experience.", plays: "Preview", badge: "Original", accent: "pink", artStyle: "orbit" },
];

const events = [
  { title: "Chaos Weekend", copy: "A limited MemeLand event.", status: "Coming Soon", variant: "lime" as const, symbol: "✹" },
  { title: "Battle Night", copy: "A competitive community event.", status: "Coming Soon", variant: "cyan" as const, symbol: "⚔" },
  { title: "Lost Signal", copy: "A mystery experience arriving soon.", status: "Coming Soon", variant: "purple" as const, symbol: "⌁" },
] as const;

const productConnections = [
  { title: "Meme Triathlon", copy: "Special campaign experiences can appear inside MemeLand.", symbol: "🏆" },
  { title: "Mega Battle", copy: "Battle events may take over areas of MemeLand.", symbol: "⚔️" },
  { title: "$WTF Legacy", copy: "Classic games remain accessible from the wider MemeGames world.", symbol: "👑" },
] as const;

const evolutionPhases = ["Discover", "Play", "Compete", "Create", "Expand"] as const;

export function MemeLandPage() {
  return (
    <div className="space-y-12 sm:space-y-14">
      <section aria-labelledby="memeland-title" className="relative overflow-hidden rounded-[var(--radius-feature)] border border-primary/40 bg-[radial-gradient(circle_at_80%_18%,rgba(43,217,254,0.2),transparent_26%),radial-gradient(circle_at_58%_90%,rgba(255,79,191,0.18),transparent_31%),linear-gradient(135deg,#4d1f9d,#251747_52%,#083b50)] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.13),0_24px_56px_rgba(3,6,15,0.34)] sm:p-8 lg:p-10">
        <div className="hero-art-grid absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="absolute -right-20 -top-20 size-64 rounded-full bg-accent-lime/10 blur-3xl" aria-hidden="true" />
        <div className="relative grid gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-3"><Badge variant="purple">MemeLand</Badge><Badge variant="lime">Early Access Soon</Badge></div>
            <h1 id="memeland-title" className="mt-6 max-w-3xl text-4xl font-semibold leading-[0.92] tracking-[-0.045em] text-white sm:text-6xl">Welcome to<br />the weird side<br />of the internet.</h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-white/75 sm:text-lg">A living MemeGames world filled with games, characters, events and internet chaos.</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row"><ButtonLink href="#explore-memeland" size="lg">Explore MemeLand</ButtonLink><ButtonLink href="#what-is-memeland" variant="outline" size="lg" className="border-white/25 bg-white/5 text-white hover:bg-white/10">What Is MemeLand?</ButtonLink></div>
          </div>
          <div className="relative min-h-72 overflow-hidden rounded-[var(--radius-panel)] border border-white/15 bg-black/20 p-5 shadow-2xl shadow-black/25 backdrop-blur-sm" role="img" aria-label="Abstract preview of a colorful MemeLand world">
            <div className="hero-art-grid absolute inset-0 opacity-75" aria-hidden="true" />
            <div className="absolute left-1/2 top-[43%] size-48 -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent-cyan/40 bg-[radial-gradient(circle_at_40%_35%,rgba(169,238,71,0.35),rgba(43,217,254,0.16)_36%,rgba(139,61,255,0.2)_68%,transparent_70%)] shadow-[0_0_60px_rgba(43,217,254,0.15)]" aria-hidden="true" />
            <div className="absolute left-1/2 top-[43%] size-32 -translate-x-1/2 -translate-y-1/2 rotate-12 rounded-[2rem] border border-accent-purple/50 bg-accent-purple/15" aria-hidden="true" />
            <div className="absolute left-1/2 top-[43%] flex size-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/25 text-4xl" aria-hidden="true">🌍</div>
            <span className="absolute left-[13%] top-[19%] text-2xl text-accent-pink" aria-hidden="true">✦</span><span className="absolute right-[14%] top-[23%] text-xl text-accent-lime" aria-hidden="true">●</span><span className="absolute left-[20%] top-[53%] text-xl text-accent-cyan" aria-hidden="true">⌁</span>
            <div className="absolute inset-x-4 bottom-4 grid grid-cols-2 gap-2">
              {destinations.map((destination) => <div key={destination.title} className="rounded-[var(--radius-control)] border border-white/12 bg-background/70 px-3 py-2 backdrop-blur-sm"><p className="truncate text-[0.65rem] font-semibold text-white">{destination.title}</p></div>)}
            </div>
          </div>
        </div>
      </section>

      <section id="what-is-memeland" className="scroll-mt-24" aria-labelledby="world-preview-title">
        <SectionHeading id="world-preview-title" title="A World Inside MemeGames" description="A flexible visual preview of a future world for games, events, characters and internet culture." eyebrow="Foundation preview · temporary zones" />
        <div className="relative mt-6 min-h-[30rem] overflow-hidden rounded-[var(--radius-feature)] border border-primary/35 bg-[radial-gradient(circle_at_50%_45%,rgba(139,61,255,0.3),transparent_27%),radial-gradient(circle_at_18%_78%,rgba(255,79,191,0.19),transparent_24%),radial-gradient(circle_at_82%_70%,rgba(43,217,254,0.2),transparent_26%),linear-gradient(180deg,#121a32,#080b14)] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_24px_52px_rgba(3,6,15,0.28)] sm:p-7">
          <div className="hero-art-grid absolute inset-0 opacity-55" aria-hidden="true" />
          <div className="absolute left-1/2 top-[39%] h-32 w-[76%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-accent-cyan/25 bg-accent-cyan/8 shadow-[0_0_70px_rgba(43,217,254,0.1)]" aria-hidden="true" />
          <div className="absolute left-[23%] top-[28%] h-24 w-16 rounded-t-[2rem] border border-accent-pink/35 bg-accent-pink/15" aria-hidden="true" />
          <div className="absolute left-[42%] top-[21%] h-36 w-20 rounded-t-[2.5rem] border border-accent-purple/45 bg-accent-purple/18" aria-hidden="true" />
          <div className="absolute right-[24%] top-[31%] h-20 w-24 rounded-t-[2rem] border border-accent-lime/35 bg-accent-lime/12" aria-hidden="true" />
          <div className="relative flex justify-between gap-4"><Badge variant="purple">MemeLand World Preview</Badge><Badge variant="default">Concept Shell</Badge></div>
          <div className="absolute inset-x-5 bottom-5 grid grid-cols-2 gap-3 sm:inset-x-7 lg:grid-cols-4">
            {destinations.map((destination) => <div key={destination.title} className={`rounded-[var(--radius-card)] border p-3 backdrop-blur-sm sm:p-4 ${destination.accent}`}><span className="text-2xl" aria-hidden="true"><SymbolIcon symbol={destination.symbol} /></span><p className="mt-2 text-xs font-semibold text-white">{destination.title}</p></div>)}
          </div>
        </div>
      </section>

      <section id="explore-memeland" className="scroll-mt-24" aria-labelledby="destinations-title">
        <SectionHeading id="destinations-title" title="🧭 Explore MemeLand" description="Four temporary destinations that show how the world could be organized." eyebrow="Local mock content" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {destinations.map((destination) => <article key={destination.title} className={`rounded-[var(--radius-card)] border p-5 transition-[border-color,box-shadow,transform] duration-200 ease-out hover:-translate-y-1 hover:shadow-[0_18px_36px_rgba(3,6,15,0.2)] motion-reduce:transform-none motion-reduce:transition-none ${destination.accent}`}><span className="text-3xl" aria-hidden="true"><SymbolIcon symbol={destination.symbol} size={32} /></span><h3 className="mt-5 text-lg font-semibold text-foreground">{destination.title}</h3><p className="mt-2 text-sm leading-6 text-foreground-muted">{destination.copy}</p></article>)}
        </div>
      </section>

      <section aria-labelledby="world-actions-title">
        <SectionHeading id="world-actions-title" title="What Happens in MemeLand?" description="A broad foundation for play, exploration, competition and discovery." />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {worldActions.map((action, index) => <article key={action.title} className="premium-panel-soft rounded-[var(--radius-card)] p-5"><div className="flex items-center justify-between"><span className="flex size-10 items-center justify-center rounded-[var(--radius-control)] border border-primary/25 bg-primary/10 text-xl text-accent-purple" aria-hidden="true"><SymbolIcon symbol={action.symbol} size={20} /></span><span className="text-xs font-semibold text-foreground-muted">0{index + 1}</span></div><h3 className="mt-5 text-lg font-semibold text-foreground">{action.title}</h3><p className="mt-2 text-sm leading-6 text-foreground-muted">{action.copy}</p></article>)}
        </div>
      </section>

      <GameSlider title="🎮 Featured in MemeLand" description="Fictional placeholders for experiences that could appear across the world." games={featuredExperiences} cardVariant="featured" linkGames={false} />

      <section aria-labelledby="events-title">
        <SectionHeading id="events-title" title="Live & Upcoming" description="Temporary event concepts that show how MemeLand could feel active." />
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {events.map((event) => <article key={event.title} className="premium-panel-soft relative overflow-hidden rounded-[var(--radius-card)] p-5"><div className="hero-art-grid absolute inset-0 opacity-20" aria-hidden="true" /><div className="relative"><div className="flex items-start justify-between gap-4"><span className="text-4xl text-accent-purple" aria-hidden="true"><SymbolIcon symbol={event.symbol} size={36} /></span><Badge variant={event.variant}>{event.status}</Badge></div><h3 className="mt-7 text-xl font-semibold text-foreground">{event.title}</h3><p className="mt-2 text-sm leading-6 text-foreground-muted">{event.copy}</p></div></article>)}
        </div>
      </section>

      <section aria-labelledby="connections-title">
        <SectionHeading id="connections-title" title="⌁ Connected to MemeGames" description="Conceptual ways existing MemeGames products could appear in the wider world." />
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {productConnections.map((product) => <article key={product.title} className="rounded-[var(--radius-card)] border border-border bg-surface p-5"><span className="text-3xl" aria-hidden="true"><SymbolIcon symbol={product.symbol} size={32} /></span><h3 className="mt-5 text-lg font-semibold text-foreground">{product.title}</h3><p className="mt-2 text-sm leading-6 text-foreground-muted">{product.copy}</p><p className="mt-4 text-xs font-semibold text-accent-purple">Conceptual connection only</p></article>)}
        </div>
      </section>

      <section aria-labelledby="identity-title" className="premium-panel relative overflow-hidden rounded-[var(--radius-panel)] p-5 sm:p-7">
        <div className="absolute -right-20 -top-20 size-56 rounded-full bg-accent-purple/12 blur-3xl" aria-hidden="true" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between"><div><Badge variant="purple">Coming Later</Badge><h2 id="identity-title" className="mt-4 text-3xl font-semibold tracking-tight text-foreground">Your MemeLand Identity</h2><p className="mt-2 max-w-xl text-sm leading-6 text-foreground-muted">A visual teaser for a possible future player identity. No profile or inventory system exists yet.</p></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:min-w-[34rem]">{[["Player level", "Level 14"], ["MemeRank", "Meme Merchant"], ["Achievements", "12"], ["Collectibles", "8"]].map(([label, value]) => <div key={label} className="rounded-[var(--radius-control)] border border-border bg-surface-elevated p-3"><p className="text-[0.65rem] font-semibold text-foreground-muted">{label}</p><p className="mt-2 font-semibold text-foreground">{value}</p></div>)}</div></div>
      </section>

      <section aria-labelledby="evolution-title">
        <SectionHeading id="evolution-title" title="MemeLand will keep growing" description="A lightweight direction, not a fixed product roadmap." />
        <ol className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
          {evolutionPhases.map((phase, index) => <li key={phase} className={`rounded-[var(--radius-card)] border p-4 ${index === 0 ? "border-accent-lime/40 bg-accent-lime/8" : "border-border bg-surface"}`}><span className="text-lg font-semibold text-accent-purple">0{index + 1}</span><p className="mt-4 text-sm font-semibold text-foreground">{phase}</p></li>)}
        </ol>
      </section>

      <section aria-labelledby="memeland-final-title" className="relative overflow-hidden rounded-[var(--radius-feature)] border border-primary/40 bg-[radial-gradient(circle_at_82%_20%,color-mix(in_srgb,var(--accent-cyan)_17%,transparent),transparent_30%),linear-gradient(135deg,color-mix(in_srgb,var(--primary)_30%,var(--surface)),var(--surface)_66%)] px-6 py-12 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.09),0_22px_48px_rgba(3,6,15,0.26)] sm:px-10 sm:py-16">
        <div className="hero-art-grid absolute inset-0 opacity-35" aria-hidden="true" />
        <div className="relative"><p className="type-label text-accent-cyan">MemeLand is just getting started.</p><h2 id="memeland-final-title" className="mx-auto mt-3 max-w-2xl text-4xl font-semibold leading-none tracking-[-0.045em] text-foreground sm:text-5xl">The internet<br />needed a world.</h2><div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row"><ButtonLink href="/wtf-legacy" size="lg">Explore the Games</ButtonLink><ButtonLink href="/leaderboard" variant="outline" size="lg">View Leaderboard</ButtonLink></div></div>
      </section>
    </div>
  );
}
