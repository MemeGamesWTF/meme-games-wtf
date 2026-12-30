import { AppIcon, type AppIconName } from "@/components/ui/app-icon";
import type { Game } from "@/data/games";

// Totals counted from the database rows, nothing else.
export function StatsStrip({ games }: { games: Game[] }) {
  const total = (field: "played" | "hearts" | "laughs") => games.reduce((sum, game) => sum + (game.legacy?.[field] ?? 0), 0);
  const format = new Intl.NumberFormat("en", { notation: "compact" });
  const stats: { label: string; value: number; icon: AppIconName; color: string }[] = [
    { label: "Games", value: games.length, icon: "gamepad", color: "text-accent-purple" },
    { label: "Plays", value: total("played"), icon: "play", color: "text-accent-cyan" },
    { label: "Hearts", value: total("hearts"), icon: "heart", color: "text-accent-pink" },
    { label: "Laughs", value: total("laughs"), icon: "sparkles", color: "text-warning" },
  ];

  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="premium-panel flex items-center gap-3 rounded-[var(--radius-card)] p-3">
          <AppIcon name={stat.icon} size={26} className={`shrink-0 ${stat.color}`} />
          <div className="flex flex-col-reverse">
            <dt className="text-xs font-semibold text-foreground-muted">{stat.label}</dt>
            <dd className="text-xl font-semibold text-foreground">{format.format(stat.value)}</dd>
          </div>
        </div>
      ))}
    </dl>
  );
}
