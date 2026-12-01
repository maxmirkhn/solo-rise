// Badges tab (P6): all achievements, grouped by category.
// Unlocked badges glow; locked ones are grey with a progress bar ("3 / 7").
import AppShell from "../components/AppShell";
import { type Achievement } from "../lib/api";
import { useStats } from "../lib/useStats";

export default function Badges() {
  const { achievements } = useStats();

  // Group badges by category, keeping the order from the server
  const groups: Record<string, Achievement[]> = {};
  achievements?.forEach((a) => (groups[a.category] ??= []).push(a));
  const unlockedCount = achievements?.filter((a) => a.unlocked).length ?? 0;

  return (
    <AppShell>
      <div className="mb-6 animate-fade-up">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Badges</h1>
        {achievements && (
          <p className="mt-1 text-muted">
            <span className="font-semibold text-text">{unlockedCount}</span> / {achievements.length} unlocked
          </p>
        )}
      </div>

      {/* Overall progress bar */}
      {achievements && (
        <div className="mb-8 h-2 overflow-hidden rounded-full bg-surface-2">
          <div className="h-full rounded-full bg-glow transition-all duration-700" style={{ width: `${(unlockedCount / achievements.length) * 100}%` }} />
        </div>
      )}

      {!achievements ? (
        // Loading skeleton
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-40 animate-pulse rounded-2xl bg-surface-2/60" />
          ))}
        </div>
      ) : (
        Object.entries(groups).map(([category, badges]) => (
          <section key={category} className="mb-8">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-muted">{category}</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {badges.map((b, i) => (
                <BadgeCard key={b.id} badge={b} delay={i * 60} />
              ))}
            </div>
          </section>
        ))
      )}
    </AppShell>
  );
}

/* ---------- One badge ---------- */
function BadgeCard({ badge, delay }: { badge: Achievement; delay: number }) {
  const percent = (badge.progress / badge.target) * 100;

  return (
    <div
      className={
        "flex animate-fade-up flex-col items-center rounded-2xl border p-4 text-center transition-all " +
        (badge.unlocked ? "border-primary/50 bg-primary/10 shadow-glow" : "border-border bg-surface/70")
      }
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Emoji: full color when unlocked, grey + faded when locked */}
      <div
        className={
          "mb-3 grid h-14 w-14 place-items-center rounded-2xl text-3xl " + (badge.unlocked ? "bg-glow" : "bg-surface-2 opacity-40 grayscale")
        }
        aria-hidden="true"
      >
        {badge.emoji}
      </div>
      <p className={`text-sm font-bold ${badge.unlocked ? "" : "text-muted"}`}>{badge.title}</p>
      <p className="mt-1 text-xs text-muted">{badge.description}</p>

      {/* Locked → progress bar, unlocked → ✓ */}
      {badge.unlocked ? (
        <p className="mt-3 text-xs font-bold text-success">✓ Unlocked</p>
      ) : (
        <div className="mt-3 w-full">
          <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full rounded-full bg-primary/70" style={{ width: `${percent}%` }} />
          </div>
          <p className="mt-1 text-xs text-muted">
            {badge.progress} / {badge.target}
          </p>
        </div>
      )}
    </div>
  );
}
