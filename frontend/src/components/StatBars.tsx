// StatBars: the 5 stats as bars.
//   <StatBars stats={...} />              → compact (on the Player Card)
//   <StatBars stats={...} variant="full" /> → big cards (Stats page), with 👑 on the strongest stat
//
// Bars compare your stats to EACH OTHER: the strongest stat has the longest bar.
import { STATS } from "../lib/game";

type Props = { stats: Record<string, number>; variant?: "compact" | "full" };

export default function StatBars({ stats, variant = "compact" }: Props) {
  const values = STATS.map((s) => stats[s.id] ?? 0);
  const max = Math.max(10, ...values); // at least 10, so tiny numbers don't look "full"
  const top = Math.max(...values);

  if (variant === "compact") {
    return (
      <div className="grid grid-cols-5 gap-2 sm:gap-3">
        {STATS.map((s) => {
          const value = stats[s.id] ?? 0;
          return (
            <div key={s.id} className="flex flex-col items-center gap-1.5" title={`${s.name}: ${value}`}>
              <span className="text-lg leading-none" aria-hidden="true">{s.emoji}</span>
              {/* Bar */}
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
                <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(value / max) * 100}%`, backgroundColor: s.color }} />
              </div>
              <span className="text-xs font-bold">{value}</span>
              <span className="sr-only">{s.name}</span>
            </div>
          );
        })}
      </div>
    );
  }

  // Full version: one card per stat
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {STATS.map((s, i) => {
        const value = stats[s.id] ?? 0;
        const isTop = value > 0 && value === top;
        return (
          <div
            key={s.id}
            className="animate-fade-up rounded-2xl border bg-surface/70 p-4"
            style={{ borderColor: isTop ? `${s.color}80` : "var(--color-border)", animationDelay: `${i * 60}ms`, boxShadow: isTop ? `0 0 24px ${s.color}33` : "none" }}
          >
            <div className="mb-3 flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl text-xl" style={{ backgroundColor: `${s.color}1f` }} aria-hidden="true">
                {s.emoji}
              </span>
              <div className="flex-1">
                <p className="font-bold">
                  {s.name} {isTop && <span title="Your strongest stat">👑</span>}
                </p>
              </div>
              <span className="text-2xl font-extrabold" style={{ color: s.color }}>
                {value}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-surface-2">
              <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.max(value > 0 ? 3 : 0, (value / max) * 100)}%`, backgroundColor: s.color }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
