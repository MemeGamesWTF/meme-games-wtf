import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { SymbolIcon } from "@/components/ui/symbol-icon";

const processSteps = [
  { number: "01", title: "Brand Idea", copy: "A campaign, product or cultural moment." },
  { number: "02", title: "We Make It Playable", copy: "MemeGames turns the idea into an interactive game or challenge." },
  { number: "03", title: "Community Plays", copy: "Players compete, share and engage." },
] as const;

const experienceTypes = [
  { symbol: "🚀", title: "Product Launches", copy: "Turn a launch into a playable moment.", accent: "text-accent-pink border-accent-pink/30 bg-accent-pink/8" },
  { symbol: "📡", title: "Events", copy: "Interactive experiences around major events.", accent: "text-accent-cyan border-accent-cyan/30 bg-accent-cyan/8" },
  { symbol: "🌐", title: "Community Campaigns", copy: "Games built for audience participation.", accent: "text-accent-lime border-accent-lime/30 bg-accent-lime/8" },
  { symbol: "🏁", title: "Branded Challenges", copy: "Competitive short-form gameplay.", accent: "text-accent-purple border-accent-purple/30 bg-accent-purple/8" },
] as const;

const concepts = [
  { title: "Speed Drop", copy: "A fast reaction game for a product launch.", symbol: "⚡", art: "from-accent-orange/70 via-accent-pink/60 to-[#57174d]", accent: "pink" as const },
  { title: "Fan Battle", copy: "Two communities compete for the highest combined score.", symbol: "⚔", art: "from-accent-cyan/65 via-primary/45 to-[#102754]", accent: "cyan" as const },
  { title: "Brand Quest", copy: "Complete short games and challenges across a campaign.", symbol: "◇", art: "from-accent-lime/60 via-accent-purple/45 to-[#243b34]", accent: "lime" as const },
] as const;

const platformFlow = ["Brand Game", "MemeGames Players", "Challenges", "Leaderboard", "Community"] as const;

export function SponsorGamesPage() {
  return (
    <div className="space-y-12 sm:space-y-14">
      <section aria-labelledby="sponsor-games-title" className="relative overflow-hidden rounded-[var(--radius-feature)] border border-primary/30 bg-[radial-gradient(circle_at_82%_18%,color-mix(in_srgb,var(--accent-cyan)_16%,transparent),transparent_28%),radial-gradient(circle_at_55%_100%,color-mix(in_srgb,var(--accent-pink)_12%,transparent),transparent_32%),linear-gradient(135deg,var(--surface-elevated),var(--surface))] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_24px_56px_rgba(3,6,15,0.25)] sm:p-8 lg:p-10">
        <div className="hero-art-grid absolute inset-0 opacity-45" aria-hidden="true" />
        <div className="relative grid gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-3"><Badge variant="purple">Sponsor Games</Badge><Badge variant="cyan"><span className="mr-1.5 size-1.5 rounded-full bg-accent-cyan" aria-hidden="true" />In Development</Badge></div>
            <h1 id="sponsor-games-title" className="mt-6 max-w-3xl text-4xl font-semibold leading-[0.93] tracking-[-0.045em] text-foreground sm:text-6xl">Brands become<br />playable.</h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-foreground-muted sm:text-lg">Interactive games and challenges built around brands, products and communities.</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row"><ButtonLink href="/partner" size="lg">Partner With Us</ButtonLink><Button variant="outline" size="lg" disabled aria-label="Sponsor Games coming soon">Coming Soon</Button></div>
          </div>

          <div className="relative min-h-72 overflow-hidden rounded-[var(--radius-panel)] border border-border bg-surface/75 p-5 shadow-2xl backdrop-blur-sm sm:p-6" role="img" aria-label="A brand idea becoming a playable MemeGames experience">
            <div className="hero-art-grid absolute inset-0 opacity-55" aria-hidden="true" />
            <div className="relative flex h-full min-h-60 items-center justify-center" aria-hidden="true">
              <div className="absolute left-[8%] top-[16%] rotate-[-5deg] rounded-[var(--radius-card)] border border-accent-pink/35 bg-accent-pink/12 p-4 shadow-xl"><span className="text-3xl">✦</span><p className="mt-2 text-xs font-semibold text-foreground">Brand Idea</p></div>
              <div className="flex size-28 items-center justify-center rounded-[2rem] border border-primary/45 bg-primary/15 text-5xl text-accent-purple shadow-[0_0_38px_rgba(139,61,255,0.18)]">▶</div>
              <div className="absolute bottom-[12%] right-[7%] rotate-3 rounded-[var(--radius-card)] border border-accent-cyan/35 bg-accent-cyan/12 p-4 shadow-xl"><span className="text-3xl">🎮</span><p className="mt-2 text-xs font-semibold text-foreground">Playable Moment</p></div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="process-title">
        <SectionHeading id="process-title" title="⌁ How Sponsor Games Work" description="A simple path from an idea to a community experience." />
        <ol className="mt-6 grid gap-4 lg:grid-cols-3">
          {processSteps.map((step, index) => (
            <li key={step.number} className="relative premium-panel-soft rounded-[var(--radius-card)] p-5 sm:p-6">
              <span className="text-xl font-semibold text-accent-purple">{step.number}</span>
              <h3 className="mt-5 text-xl font-semibold text-foreground">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-foreground-muted">{step.copy}</p>
              {index < processSteps.length - 1 ? <span className="absolute left-1/2 top-full z-10 flex h-4 -translate-x-1/2 items-center font-semibold text-accent-purple lg:left-full lg:top-1/2 lg:w-4 lg:-translate-y-1/2 lg:translate-x-0" aria-hidden="true"><span className="lg:hidden">↓</span><span className="hidden lg:inline">→</span></span> : null}
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="experience-types-title">
        <SectionHeading id="experience-types-title" title="🎮 What Can Become a Game?" description="Flexible formats for launches, events and community moments." />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {experienceTypes.map((experience) => <article key={experience.title} className={`rounded-[var(--radius-card)] border p-5 ${experience.accent}`}><span className="text-3xl" aria-hidden="true"><SymbolIcon symbol={experience.symbol} size={32} /></span><h3 className="mt-5 text-lg font-semibold text-foreground">{experience.title}</h3><p className="mt-2 text-sm leading-6 text-foreground-muted">{experience.copy}</p></article>)}
        </div>
      </section>

      <section aria-labelledby="concepts-title">
        <SectionHeading id="concepts-title" title="Possible Experiences" description="Fictional examples of how a sponsor campaign could become playable." eyebrow="Concepts only" />
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {concepts.map((concept) => <article key={concept.title} className="group overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_16px_34px_rgba(3,6,15,0.18)] transition-[border-color,box-shadow,transform] duration-200 ease-out hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_20px_42px_rgba(3,6,15,0.25)] motion-reduce:transform-none motion-reduce:transition-none"><div className={`hero-art-grid flex aspect-[16/8] items-center justify-center bg-gradient-to-br text-6xl text-white ${concept.art}`} aria-hidden="true"><SymbolIcon symbol={concept.symbol} size={56} /></div><div className="p-5"><Badge variant={concept.accent}>Concept</Badge><h3 className="mt-4 text-2xl font-semibold text-foreground">{concept.title}</h3><p className="mt-2 text-sm leading-6 text-foreground-muted">{concept.copy}</p></div></article>)}
        </div>
      </section>

      <section aria-labelledby="why-sponsor-title">
        <SectionHeading id="why-sponsor-title" title="◆ Why MemeGames?" description="Built for interaction, competition and community participation." />
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[["Playable Culture", "Turn internet attention into interaction."], ["Competition", "Leaderboards and challenges create reasons to return."], ["Shareable", "Designed for community participation and social moments."]].map(([title, copy], index) => <article key={title} className="premium-panel-soft rounded-[var(--radius-card)] p-5"><span className="text-xs font-semibold text-accent-purple">0{index + 1}</span><h3 className="mt-4 text-lg font-semibold text-foreground">{title}</h3><p className="mt-2 text-sm leading-6 text-foreground-muted">{copy}</p></article>)}
        </div>
      </section>

      <section aria-labelledby="ecosystem-title" className="premium-panel rounded-[var(--radius-panel)] p-5 sm:p-7">
        <div className="text-center"><p className="type-label text-accent-cyan">Platform connection</p><h2 id="ecosystem-title" className="mt-2 text-3xl font-semibold tracking-tight text-foreground">From Brand to Community</h2></div>
        <ol className="mt-7 grid gap-2 sm:grid-cols-5 sm:items-center">
          {platformFlow.map((item, index) => <li key={item} className="relative"><div className={`rounded-[var(--radius-control)] border p-4 text-center text-sm font-semibold  ${index === 0 ? "border-accent-pink/35 bg-accent-pink/8 text-accent-pink" : index === platformFlow.length - 1 ? "border-accent-lime/35 bg-accent-lime/8 text-accent-lime" : "border-border bg-surface-elevated text-foreground"}`}>{item}</div>{index < platformFlow.length - 1 ? <span className="flex h-5 items-center justify-center font-semibold text-accent-purple sm:absolute sm:left-full sm:top-1/2 sm:z-10 sm:h-auto sm:w-2 sm:-translate-y-1/2" aria-hidden="true"><span className="sm:hidden">↓</span><span className="hidden sm:inline">→</span></span> : null}</li>)}
        </ol>
      </section>

      <section aria-labelledby="sponsor-final-title" className="relative overflow-hidden rounded-[var(--radius-feature)] border border-primary/40 bg-[radial-gradient(circle_at_82%_20%,color-mix(in_srgb,var(--accent-cyan)_16%,transparent),transparent_30%),linear-gradient(135deg,color-mix(in_srgb,var(--primary)_28%,var(--surface)),var(--surface)_65%)] px-6 py-12 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_22px_48px_rgba(3,6,15,0.24)] sm:px-10 sm:py-16">
        <div className="hero-art-grid absolute inset-0 opacity-35" aria-hidden="true" />
        <div className="relative"><p className="type-label text-accent-cyan">Coming soon</p><h2 id="sponsor-final-title" className="mx-auto mt-3 max-w-2xl text-4xl font-semibold leading-none tracking-[-0.045em] text-foreground sm:text-5xl">Got an idea<br />worth playing?</h2><p className="mx-auto mt-4 max-w-xl text-base leading-7 text-foreground-muted">We&apos;re building the next generation of interactive brand experiences.</p><div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row"><ButtonLink href="/partner" size="lg">Partner With Us</ButtonLink><ButtonLink href="/wtf-legacy" variant="outline" size="lg">Explore MemeGames</ButtonLink></div></div>
      </section>
    </div>
  );
}
