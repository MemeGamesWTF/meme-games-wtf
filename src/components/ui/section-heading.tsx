import type { HTMLAttributes, ReactNode } from "react";
import { AppIcon, type AppIconName } from "@/components/ui/app-icon";

const sectionIcons: Record<string, { name: AppIconName; accent: string }> = {
  "🔥": { name: "flame", accent: "text-accent-pink" },
  "✨": { name: "sparkles", accent: "text-accent-cyan" },
  "⭐": { name: "star", accent: "text-warning" },
  "🏆": { name: "trophy", accent: "text-warning" },
  "👑": { name: "crown", accent: "text-warning" },
  "🎯": { name: "target", accent: "text-accent-pink" },
  "🌐": { name: "globe", accent: "text-accent-cyan" },
  "🧭": { name: "globe", accent: "text-accent-cyan" },
  "🎮": { name: "gamepad", accent: "text-accent-purple" },
  "⚔": { name: "swords", accent: "text-accent-pink" },
  "⚔️": { name: "swords", accent: "text-accent-pink" },
  "⚡": { name: "bolt", accent: "text-accent-cyan" },
  "📊": { name: "leaderboard", accent: "text-warning" },
  "💬": { name: "message", accent: "text-accent-cyan" },
};

export type SectionHeadingProps = HTMLAttributes<HTMLDivElement> & {
  title: string;
  description?: string;
  eyebrow?: ReactNode;
};

export function SectionHeading({
  title,
  description,
  eyebrow,
  className = "",
  ...props
}: SectionHeadingProps) {
  const firstSpace = title.indexOf(" ");
  const possibleSymbol = firstSpace > 0 ? title.slice(0, firstSpace) : "";
  const hasSymbol = Boolean(possibleSymbol && !/^[a-z0-9]/i.test(possibleSymbol));
  const headingText = hasSymbol ? title.slice(firstSpace + 1) : title;
  const icon = sectionIcons[possibleSymbol];

  return (
    <div className={className} {...props}>
      {eyebrow ? (
        <div className="mb-2 type-label text-accent-purple">{eyebrow}</div>
      ) : null}
      <h2 className="type-section-heading flex min-h-8 items-center gap-2.5 font-semibold text-foreground drop-shadow-sm">
        {icon ? (
          <span className={`icon-tile size-9 rounded-[var(--radius-control)] ${icon.accent}`} aria-hidden="true">
            <AppIcon name={icon.name} size={19} />
          </span>
        ) : hasSymbol ? (
          <span className="grid size-9 shrink-0 place-items-center text-[0.9em] leading-none" aria-hidden="true">{possibleSymbol}</span>
        ) : null}
        <span>{headingText}</span>
      </h2>
      {description ? (
        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-foreground-muted">
          {description}
        </p>
      ) : null}
    </div>
  );
}
