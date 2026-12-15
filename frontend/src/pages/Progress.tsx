// Progress tab (P7): this week's XP vs last week, a 7-day bar chart, and the last 14 days of history.
import { useEffect, useState } from "react";
import AppShell from "../components/AppShell";
import Card from "../components/Card";
import { api, type ProgressData } from "../lib/api";
import { getStat } from "../lib/game";

const GOLD = "#fbbf24"; // Perfect Day color (same as the quest board)

// "2026-12-02" → a Date at local midnight (so weekday names match the user's calendar)
const toDate = (date: string) => new Date(`${date}T00:00:00`);

export default function Progress() {
  const [data, setData] = useState<ProgressData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<ProgressData>("/progress")
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : "Couldn't load progress."));
  }, []);

  return (
    <AppShell>
      <div className="mb-6 animate-fade-up">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Quest XP history</h1>
        <p className="mt-1 text-muted">Your last 7 days, and everything you did in the last 2 weeks.</p>
      </div>

      {error && <p className="rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>}

      {!data && !error && (
        <div className="space-y-3">
          <div className="h-64 animate-pulse rounded-2xl bg-surface-2/60" />
          <div className="h-32 animate-pulse rounded-2xl bg-surface-2/60" />
        </div>
      )}

      {data && (
        <>
          <WeekChart data={data} />
          <History history={data.history} />
        </>
      )}
    </AppShell>
  );
}

/* =====================================================================
   WEEK CHART — 7 bars, one per day. Today is highlighted, Perfect Days are gold.
   ===================================================================== */
function WeekChart({ data }: { data: ProgressData }) {
  const max = Math.max(50, ...data.week.map((d) => d.xp)); // at least 50 so small days don't fill the chart
  const diff = data.thisWeekXp - data.lastWeekXp;
  const todayDate = data.week[data.week.length - 1].date;

  return (
    <Card className="animate-fade-up p-6 sm:p-8">
      {/* Totals */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted">Last 7 days</p>
          <p className="text-4xl font-extrabold">
            <span className="text-gradient">{data.thisWeekXp}</span> <span className="text-lg text-muted">XP</span>
          </p>
        </div>
        {/* Compared with the 7 days before */}
        {(data.thisWeekXp > 0 || data.lastWeekXp > 0) && (
          <span
            className={`rounded-full px-3 py-1 text-sm font-semibold ${diff >= 0 ? "bg-success/15 text-success" : "bg-danger/15 text-danger"}`}
          >
            {diff >= 0 ? "▲" : "▼"} {Math.abs(diff)} XP vs previous week
          </span>
        )}
      </div>

      {/* Bars */}
      <div className="mt-8 flex h-48 items-end gap-2 sm:gap-4" role="img" aria-label="XP earned per day, last 7 days">
        {data.week.map((day) => {
          const isToday = day.date === todayDate;
          const height = day.xp > 0 ? Math.max(6, (day.xp / max) * 100) : 0;
          return (
            <div key={day.date} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
              {/* XP number above the bar */}
              <span className={`text-xs font-bold ${day.xp > 0 ? "" : "text-muted/50"}`}>{day.xp || "–"}</span>
              <div className="flex w-full flex-1 items-end">
                <div
                  className="w-full rounded-t-lg transition-all duration-700"
                  title={`${day.quests} quest${day.quests === 1 ? "" : "s"}${day.perfect ? " · Perfect Day" : ""}`}
                  style={{
                    height: `${height}%`,
                    background: day.perfect ? GOLD : "linear-gradient(180deg, var(--color-accent), var(--color-primary))",
                    opacity: isToday || day.xp === 0 ? 1 : 0.75,
                    boxShadow: isToday && day.xp > 0 ? "var(--shadow-glow)" : "none",
                  }}
                />
              </div>
              {/* Day name under the bar */}
              <span className={`text-xs ${isToday ? "font-bold text-primary" : "text-muted"}`}>
                {isToday ? "Today" : toDate(day.date).toLocaleDateString(undefined, { weekday: "short" })}
              </span>
            </div>
          );
        })}
      </div>
      {data.week.some((d) => d.perfect) && (
        <p className="mt-4 text-xs text-muted">
          <span style={{ color: GOLD }}>■</span> Gold = Perfect Day
        </p>
      )}
    </Card>
  );
}

/* =====================================================================
   HISTORY — grouped by day, newest first
   ===================================================================== */
function History({ history }: { history: ProgressData["history"] }) {
  // Friendly day names: "Today", "Yesterday", or "Mon, Nov 30"
  const label = (date: string) => {
    const days = Math.round((toDate(new Date().toLocaleDateString("en-CA")).getTime() - toDate(date).getTime()) / 86400000);
    if (days === 0) return "Today";
    if (days === 1) return "Yesterday";
    return toDate(date).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
  };

  return (
    <section className="mt-8">
      <h2 className="mb-3 text-lg font-bold">History</h2>

      {history.length === 0 ? (
        <Card className="text-center text-sm text-muted">No quests completed in the last 2 weeks yet. Your story starts with one tick.</Card>
      ) : (
        <div className="space-y-4">
          {history.map((day) => {
            const total = day.items.reduce((sum, i) => sum + i.xp, 0) + day.bonusXp;
            return (
              <Card key={day.date} className="animate-fade-up p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between">
                  <p className="font-bold">{label(day.date)}</p>
                  <p className="text-sm font-semibold text-primary">+{total} XP</p>
                </div>
                <ul className="space-y-2">
                  {day.items.map((item) => {
                    const stat = getStat(item.stat);
                    return (
                      <li key={item.id} className="flex items-center gap-3 text-sm">
                        <span aria-hidden="true">{stat.emoji}</span>
                        <span className={`flex-1 truncate ${item.title === "Deleted quest" ? "italic text-muted" : ""}`}>{item.title}</span>
                        <span className="text-muted">+{item.xp}</span>
                      </li>
                    );
                  })}
                  {day.bonusXp > 0 && (
                    <li className="flex items-center gap-3 text-sm" style={{ color: GOLD }}>
                      <span aria-hidden="true">✨</span>
                      <span className="flex-1 font-semibold">Perfect Day bonus</span>
                      <span>+{day.bonusXp}</span>
                    </li>
                  )}
                </ul>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
