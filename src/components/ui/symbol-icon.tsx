import { AppIcon, type AppIconName } from "@/components/ui/app-icon";

const symbolIcons: Record<string, AppIconName> = {
  "🏆": "trophy",
  "⚔": "swords",
  "⚔️": "swords",
  "👑": "crown",
  "🎮": "gamepad",
  "🌐": "globe",
  "🌍": "globe",
  "🌀": "sparkles",
  "🌟": "star",
  "⚡": "bolt",
  "🚀": "sparkles",
  "🛒": "shop",
  "👕": "shop",
  "🧢": "shop",
  "📊": "leaderboard",
  "📡": "globe",
  "🏁": "target",
  "✦": "star",
  "✹": "star",
  "◆": "star",
  "◉": "target",
  "▰": "leaderboard",
  "✓": "check",
  "▶": "play",
  "☾": "moon",
  "⌁": "bolt",
  "♛": "crown",
  "◈": "star",
  "◇": "star",
  "▣": "shield",
  "◎": "target",
  "↗": "trend-up",
};

/** Draws a line icon for a known symbol and falls back to the text itself (for marks like "TEE"). */
export function SymbolIcon({ symbol, size = 24, className }: { symbol: string; size?: number; className?: string }) {
  const name = symbolIcons[symbol];
  return name ? <AppIcon name={name} size={size} className={className} /> : <>{symbol}</>;
}
