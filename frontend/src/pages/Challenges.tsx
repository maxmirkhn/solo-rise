// Challenges tab: ready-made 7-day plans (e.g. Phone Reset). Start one with a tap,
// its daily tasks join your quests, and a new lesson unlocks every day.
// Templates live in backend/src/challenges.ts.
import { useCallback, useEffect, useState } from "react";
import AppShell from "../components/AppShell";
import Button from "../components/Button";
import Icon from "../components/Icon";
import QuestBoard from "../components/QuestBoard";
import { api, type ChallengeDay, type ChallengesData, type ChallengeTemplate } from "../lib/api";
import { getStat } from "../lib/game";

const GOLD = "#fbbf24";

export default function Challenges() {
  const [data, setData] = useState<ChallengesData | null>(null);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<ChallengeTemplate | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setData(await api<ChallengesData>("/challenges"));
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't load challenges.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function start(key: string) {
    setBusy(true);
    setError("");
    try {
      await api("/challenges/start", { method: "POST", body: { key } });
      setPreview(null);
      await load();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't start the challenge.");
      setPreview(null);
    } finally {
      setBusy(false);
    }
  }

  async function quit() {
    if (!confirm("Quit this challenge? Its tasks will be removed from your quests. XP you earned stays.")) return;
    setBusy(true);
    try {
      await api("/challenges/quit", { method: "POST" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  const current = data?.current;
  const hasActive = current?.status === "active";

  return (
    <AppShell>
      <div className="mb-6 animate-fade-up">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Challenges</h1>
        <p className="mt-1 text-muted">Ready-made 7-day plans. Pick one and just follow it, day by day.</p>
      </div>

      {error && (
        <div role="alert" className="mb-4 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}

      {!data ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-surface-2/60" />
          ))}
        </div>
      ) : (
        <>
          {/* ---------- Current challenge ---------- */}
          {current && (
            <section className="mb-10 animate-fade-up">
              <div
                className="rounded-3xl border bg-surface/70 p-5 sm:p-7"
                style={{ borderColor: `${current.color}55`, boxShadow: `0 0 40px ${current.color}1a` }}
              >
                <div className="flex items-start gap-4">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-3xl" style={{ backgroundColor: `${current.color}22` }}>
                    {current.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold tracking-widest uppercase" style={{ color: current.color }}>
                      {current.status === "completed" ? "Completed" : `Day ${current.dayNumber} of ${current.totalDays}`}
                    </p>
                    <h2 className="text-xl font-extrabold sm:text-2xl">{current.title}</h2>
                    <p className="text-sm text-muted">
                      {current.daysDone} / {current.totalDays} days done
                    </p>
                  </div>
                  {hasActive && (
                    <button type="button" onClick={quit} disabled={busy} className="cursor-pointer rounded-lg px-2 py-1 text-xs text-muted hover:bg-surface-2 hover:text-danger">
                      Quit
                    </button>
                  )}
                </div>

                <DayDots days={current.days} color={current.color} />

                {current.status === "completed" && (
                  <div
                    className="mt-5 flex animate-pop-in items-center gap-3 rounded-2xl border px-4 py-3"
                    style={{ borderColor: `${GOLD}80`, backgroundColor: `${GOLD}14` }}
                  >
                    <span className="text-2xl">🏆</span>
                    <div>
                      <p className="font-extrabold" style={{ color: GOLD }}>
                        CHALLENGE COMPLETE
                      </p>
                      <p className="text-sm text-muted">Every day done. +{current.bonusXp} bonus XP earned. Pick your next challenge below!</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Today's tasks (tick here or on Home) */}
              <div className="mt-6">
                <QuestBoard challengeOnly onChange={load} />
              </div>

              {/* Lessons: one per day, future ones locked */}
              <h3 className="mt-8 mb-3 text-sm font-semibold uppercase tracking-widest text-muted">Daily lessons</h3>
              <ol className="space-y-3">
                {current.days.map((d) => (
                  <LessonCard key={d.day} day={d} color={current.color} />
                ))}
              </ol>
            </section>
          )}

          {/* ---------- Browse ---------- */}
          <section>
            <h2 className="mb-1 text-lg font-bold">{current ? "More challenges" : "Pick a challenge"}</h2>
            <p className="mb-4 text-sm text-muted">
              {hasActive
                ? "Finish your current challenge to start another."
                : `Its daily tasks are added to your quests for 7 days. Finish every day for +${data.bonusXp} XP.`}
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {data.templates.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setPreview(t)}
                  className="flex cursor-pointer flex-col rounded-2xl border border-border bg-surface/70 p-5 text-left transition-all hover:-translate-y-0.5 hover:border-primary/50"
                >
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-xl text-2xl" style={{ backgroundColor: `${t.color}22` }}>
                      {t.emoji}
                    </span>
                    <div>
                      <p className="font-bold">{t.title}</p>
                      <p className="text-xs text-muted">
                        {t.totalDays} days · {t.quests.length} tasks a day
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-muted">{t.tagline}</p>
                  <span className="mt-3 text-sm font-semibold" style={{ color: t.color }}>
                    See the plan →
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* ---------- History ---------- */}
          {data.history.length > 0 && (
            <section className="mt-10">
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-muted">Past challenges</h2>
              <ul className="space-y-2">
                {data.history.map((h) => (
                  <li key={h.id} className="flex items-center gap-3 rounded-2xl border border-border bg-surface/60 px-4 py-3">
                    <span className="text-xl">{h.emoji}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{h.title}</p>
                      <p className="text-xs text-muted">Started {formatDate(h.startDate)}</p>
                    </div>
                    <span className={`text-sm font-semibold ${h.status === "completed" ? "text-success" : "text-muted"}`}>
                      {h.status === "completed" ? "🏆 " : h.status === "quit" ? "Quit · " : ""}
                      {h.daysDone}/{h.totalDays} days
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      {preview && (
        <PreviewModal
          template={preview}
          bonusXp={data?.bonusXp ?? 0}
          canStart={!hasActive}
          busy={busy}
          onStart={() => start(preview.key)}
          onClose={() => setPreview(null)}
        />
      )}
    </AppShell>
  );
}

/* ---------- Row of day circles: ✓ done, ✕ missed, ring = today ---------- */
function DayDots({ days, color }: { days: ChallengeDay[]; color: string }) {
  return (
    <div className="mt-5 flex gap-1.5 sm:gap-2">
      {days.map((d) => (
        <div key={d.day} className="flex flex-1 flex-col items-center gap-1">
          <span
            className="grid aspect-square w-full max-w-10 place-items-center rounded-full border-2 text-xs font-bold"
            style={{
              borderColor: d.status === "upcoming" ? "var(--color-border)" : d.status === "missed" ? "var(--color-danger)" : color,
              backgroundColor: d.status === "done" ? color : "transparent",
              color: d.status === "done" ? "var(--color-bg)" : d.status === "missed" ? "var(--color-danger)" : "var(--color-muted)",
              boxShadow: d.status === "today" ? `0 0 14px ${color}88` : "none",
            }}
            title={`Day ${d.day}: ${d.status}`}
          >
            {d.status === "done" ? <Icon name="check" className="h-4 w-4" /> : d.status === "missed" ? <Icon name="x" className="h-3.5 w-3.5" /> : d.day}
          </span>
          <span className="text-[10px] text-muted">D{d.day}</span>
        </div>
      ))}
    </div>
  );
}

/* ---------- One daily lesson ---------- */
function LessonCard({ day, color }: { day: ChallengeDay; color: string }) {
  const locked = day.tip === null;
  const isToday = day.status === "today";
  return (
    <li
      className={`flex gap-3 rounded-2xl border p-4 ${locked ? "border-border/60 bg-surface/30" : "bg-surface/70"}`}
      style={isToday ? { borderColor: `${color}88` } : locked ? undefined : { borderColor: "var(--color-border)" }}
    >
      <span
        className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-bold"
        style={{ backgroundColor: locked ? "var(--color-surface-2)" : `${color}22`, color: locked ? "var(--color-muted)" : color }}
      >
        {locked ? <Icon name="lock" className="h-4 w-4" /> : day.day}
      </span>
      <div className="min-w-0">
        <p className={`font-bold ${locked ? "text-muted" : ""}`}>
          {day.title}
          {isToday && (
            <span className="ml-2 rounded-md px-1.5 py-0.5 text-[10px] font-bold tracking-wider uppercase" style={{ backgroundColor: `${color}22`, color }}>
              Today
            </span>
          )}
        </p>
        <p className="text-sm text-muted">{locked ? `Unlocks on Day ${day.day}` : day.tip}</p>
      </div>
    </li>
  );
}

/* ---------- "See the plan" pop-up ---------- */
function PreviewModal({
  template: t,
  bonusXp,
  canStart,
  busy,
  onStart,
  onClose,
}: {
  template: ChallengeTemplate;
  bonusXp: number;
  canStart: boolean;
  busy: boolean;
  onStart: () => void;
  onClose: () => void;
}) {
  // Close with Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-bg/80 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.title}
        className="max-h-[90vh] w-full max-w-lg animate-pop-in overflow-y-auto rounded-3xl border border-border bg-surface p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-3xl" style={{ backgroundColor: `${t.color}22` }}>
            {t.emoji}
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-extrabold">{t.title}</h2>
            <p className="text-sm text-muted">{t.tagline}</p>
          </div>
          <button type="button" onClick={onClose} className="cursor-pointer rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-text" aria-label="Close">
            <Icon name="x" className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-4 text-sm">{t.why}</p>

        <h3 className="mt-5 mb-2 text-xs font-semibold uppercase tracking-widest text-muted">Every day you'll</h3>
        <ul className="space-y-2">
          {t.quests.map((q) => {
            const stat = getStat(q.stat);
            return (
              <li key={q.title} className="flex items-center gap-3 rounded-xl border border-border bg-surface-2/50 px-3 py-2 text-sm">
                <span>{stat.emoji}</span>
                <span className="flex-1">{q.title}</span>
                <span className="text-xs font-semibold text-primary">+{q.xp} XP</span>
              </li>
            );
          })}
        </ul>

        <h3 className="mt-5 mb-2 text-xs font-semibold uppercase tracking-widest text-muted">The {t.totalDays}-day plan</h3>
        <ol className="grid grid-cols-1 gap-1 text-sm sm:grid-cols-2">
          {t.dayTitles.map((title, i) => (
            <li key={i} className="text-muted">
              <span className="font-semibold" style={{ color: t.color }}>
                Day {i + 1}
              </span>{" "}
              {title}
            </li>
          ))}
        </ol>

        <p className="mt-5 text-xs text-muted">🏆 Finish all {t.totalDays} days for +{bonusXp} bonus XP.</p>

        <Button className="mt-4 w-full" size="lg" disabled={!canStart || busy} onClick={onStart}>
          {canStart ? (busy ? "Starting…" : "Start challenge") : "Finish your current challenge first"}
        </Button>
      </div>
    </div>
  );
}

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "short" });
}
