// StreakBadge: "🔥 5 day streak" chip. The flame color evolves at 7 / 30 / 100 days (P5 idea #2).
import { flameFor } from "../lib/game";
import Icon from "./Icon";

export default function StreakBadge({ days }: { days: number }) {
  const flame = flameFor(days);
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-bold"
      style={{ borderColor: `${flame.color}66`, backgroundColor: `${flame.color}14`, color: flame.color }}
      title={flame.name}
    >
      <Icon name="flame" className={`h-4 w-4 ${days > 0 ? "animate-pulse" : ""}`} />
      {days} day streak
    </span>
  );
}
