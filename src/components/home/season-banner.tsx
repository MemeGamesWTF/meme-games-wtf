import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";

const seasonPreviews = [
  { label: "Signal Sprint", accent: "bg-accent-cyan" },
  { label: "Glitch Trials", accent: "bg-accent-pink" },
  { label: "Lost Frequency", accent: "bg-accent-lime" },
];

export function SeasonBanner() {
  return (
    <section
      aria-labelledby="current-season-title"
      className="season-banner relative overflow-hidden rounded-[var(--radius-feature)] border border-accent-purple/40 bg-[radial-gradient(circle_at_75%_20%,rgba(43,217,254,0.2),transparent_28%),linear-gradient(135deg,rgba(88,28,190,0.88),rgba(35,22,76,0.96)_48%,rgba(10,37,68,0.95))] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_22px_50px_rgba(32,10,75,0.28)] sm:p-8"
    >
      <div className="hero-art-grid absolute inset-0 opacity-60" aria-hidden="true" />
      <div
        className="absolute -right-24 -top-24 size-72 rounded-full bg-accent-purple/15 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="purple">Mega Battle</Badge>
            <span className="type-label text-foreground-muted">
              24 days remaining
            </span>
          </div>

          <p className="mt-6 type-label text-accent-cyan">Current Battle</p>
          <h2
            id="current-season-title"
            className="mt-2 max-w-xl text-4xl font-semibold leading-none tracking-[-0.04em] text-foreground sm:text-5xl"
          >
            Memeverse: Signal Lost
          </h2>
          <p className="mt-5 max-w-lg text-lg leading-7 text-foreground-muted">
            New games. New challenges. Limited-time rewards.
          </p>

          <ButtonLink
            href="/mega-battle"
            variant="primary"
            size="lg"
            className="mt-7"
            aria-label="Enter Mega Battle"
          >
            Enter Mega Battle
          </ButtonLink>
        </div>

        <div
          className="relative min-h-52 rounded-[var(--radius-card)] border border-white/15 bg-background/35 p-4 shadow-2xl shadow-black/20 backdrop-blur-sm sm:min-h-64"
          role="img"
          aria-label="Abstract preview artwork for Memeverse: Signal Lost"
        >
          <div className="hero-art-grid absolute inset-0" aria-hidden="true" />
          <div
            className="absolute left-1/2 top-[42%] flex size-36 -translate-x-1/2 -translate-y-1/2 rotate-6 items-center justify-center rounded-[2rem] border-2 border-accent-purple/60 bg-accent-purple/10 text-6xl shadow-[0_0_40px_rgba(184,77,255,0.25)]"
            aria-hidden="true"
          >🌌</div>
          <div
            className="absolute left-1/2 top-1/2 size-24 -translate-x-1/2 -translate-y-1/2 -rotate-12 rounded-full border border-accent-cyan/60"
            aria-hidden="true"
          />

          <div className="absolute inset-x-4 bottom-4 grid grid-cols-3 gap-2">
            {seasonPreviews.map((preview) => (
              <div
                key={preview.label}
                className="min-w-0 rounded-[var(--radius-control)] border border-white/15 bg-surface/85 p-3 shadow-lg shadow-black/15"
              >
                <span
                  className={`block h-1.5 w-7 rounded-full ${preview.accent}`}
                  aria-hidden="true"
                />
                <span className="mt-2 block truncate text-xs font-semibold text-foreground">
                  {preview.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
