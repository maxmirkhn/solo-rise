// Stats tab: big streak card + the 5 stats.
import AppShell from "../components/AppShell";
import Card from "../components/Card";
import Icon from "../components/Icon";
import StatBars from "../components/StatBars";
import { XP_PER_STAT_POINT, flameFor } from "../lib/game";
import { useStats } from "../lib/useStats";

export default function Stats() {
  const { data } = useStats();

  return (
    <AppShell>
      <div className="mb-6 animate-fade-up">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Quest stats</h1>
        <p className="mt-1 text-muted">Every {XP_PER_STAT_POINT} XP from a quest = +1 point in its stat.</p>
      </div>

      {!data ? (
        // Loading skeleton
        <div className="space-y-3">
          <div className="h-40 animate-pulse rounded-2xl bg-surface-2/60" />
          <div className="h-24 animate-pulse rounded-2xl bg-surface-2/60" />
        </div>
      ) : (
        <>
          <StreakCard streak={data.streak} />
          <h2 className="mt-8 mb-3 text-lg font-bold">Your stats</h2>
          <StatBars stats={data.stats} variant="full" />
        </>
      )}
    </AppShell>
  );
}

/* ---------- The big streak card ---------- */
function StreakCard({ streak }: { streak: NonNullable<ReturnType<typeof useStats>["data"]>["streak"] }) {
  const flame = flameFor(streak.current);
  const atRisk = streak.current > 0 && !streak.doneToday; // streak alive, but today not done yet

  return (
    <Card className="animate-fade-up relative overflow-hidden p-6 sm:p-8" style={{ borderColor: `${flame.color}66`, boxShadow: `0 0 40px ${flame.color}26` }}>
      {/* Glow in the flame color */}
      <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full blur-3xl" style={{ backgroundColor: `${flame.color}33` }} />

      <div className="relative flex items-center gap-5">
        {/* Big flame */}
        <div className="grid h-20 w-20 shrink-0 place-items-center rounded-3xl" style={{ backgroundColor: `${flame.color}1f`, color: flame.color }}>
          <Icon name="flame" className={`h-11 w-11 ${streak.current > 0 ? "animate-pulse" : ""}`} />
        </div>
        <div>
          <p className="text-5xl font-extrabold leading-none" style={{ color: flame.color }}>
            {streak.current}
          </p>
          <p className="mt-1 font-semibold">day streak</p>
          <p className="text-sm text-muted">
            Best: {streak.longest} · <span style={{ color: flame.color }}>{flame.name}</span>
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="relative mt-6 space-y-2 text-sm">
        {atRisk && (
          <p className="rounded-xl border border-danger/40 bg-danger/10 px-4 py-2.5 text-danger">
            Complete a quest today to keep your 🔥 {streak.current}-day streak!
          </p>
        )}
        {streak.current === 0 && <p className="text-muted">Complete a quest today to light your flame.</p>}
        {streak.doneToday && <p className="text-success">✓ Today counts. See you tomorrow, hero.</p>}
        {streak.restUsedThisWeek && (
          <p className="text-muted">🛡️ Rest day used this week — a missed day was forgiven. Next miss breaks the streak.</p>
        )}
        {flame.next && (
          <p className="text-muted">
            Next flame: <span style={{ color: flame.next.color }}>{flame.next.name}</span> at {flame.next.min} days
          </p>
        )}
      </div>
    </Card>
  );
}
