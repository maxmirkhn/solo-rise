// Focus tab: Pomodoro technique page. 25 min focus → 5 min break → repeat.
// The timer lives in lib/pomodoro.ts, so it keeps running when you open other tabs
// (the Focus tab then shows the time left).
import AppShell from "../components/AppShell";
import Icon from "../components/Icon";
import {
  DURATIONS,
  formatTime,
  reset,
  sessionsToday,
  setMode,
  skip,
  startPause,
  usePomodoro,
  type PomodoroMode,
} from "../lib/pomodoro";

const MODES: { mode: PomodoroMode; label: string }[] = [
  { mode: "focus", label: `Focus · ${DURATIONS.focus / 60} min` },
  { mode: "break", label: `Break · ${DURATIONS.break / 60} min` },
];

const STEPS = [
  { emoji: "🎯", title: "Pick one task", text: "Choose a single quest or task to work on." },
  { emoji: "📚", title: "Focus for 25 min", text: "Work with no phone, no tabs, no distractions." },
  { emoji: "☕", title: "Rest for 5 min", text: "Stand up, stretch, drink water." },
  { emoji: "🔁", title: "Repeat", text: "After 4 rounds, take a longer 15–30 min break." },
];

// Ring size (SVG units)
const R = 120;
const CIRCLE = 2 * Math.PI * R;

export default function Focus() {
  const { mode, running, secondsLeft, total } = usePomodoro();
  const isFocus = mode === "focus";
  const progress = 1 - secondsLeft / total;
  const sessions = sessionsToday();
  const color = isFocus ? "var(--color-primary)" : "var(--color-success)";

  return (
    <AppShell>
      <div className="mb-6 animate-fade-up">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Focus Mode</h1>
        <p className="mt-1 text-muted">The Pomodoro technique: 25 minutes of focus, then a 5-minute break.</p>
      </div>

      <section className="animate-fade-up rounded-3xl border border-border bg-surface/60 p-6 sm:p-10">
        {/* Focus / Break switch */}
        <div className="mx-auto flex w-fit gap-1 rounded-2xl border border-border bg-surface-2/60 p-1">
          {MODES.map((m) => (
            <button
              key={m.mode}
              type="button"
              onClick={() => m.mode !== mode && setMode(m.mode)}
              aria-pressed={m.mode === mode}
              className={`cursor-pointer rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                m.mode === mode
                  ? m.mode === "focus"
                    ? "bg-primary text-white"
                    : "bg-success text-white"
                  : "text-muted hover:text-text"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Ring timer */}
        <div className="relative mx-auto mt-8 aspect-square w-full max-w-72">
          <svg viewBox="0 0 280 280" className="h-full w-full -rotate-90">
            <circle cx="140" cy="140" r={R} fill="none" stroke="var(--color-border)" strokeWidth="12" />
            <circle
              cx="140"
              cy="140"
              r={R}
              fill="none"
              stroke={color}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={CIRCLE}
              strokeDashoffset={CIRCLE * (1 - progress)}
              className="transition-[stroke-dashoffset] duration-1000 ease-linear"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-sm font-bold tracking-widest uppercase ${isFocus ? "text-primary" : "text-success"}`}>
              {isFocus ? "📚 Focus" : "☕ Break"}
            </span>
            <span className="mt-1 font-mono text-6xl font-bold tabular-nums sm:text-7xl" aria-live="off">
              {formatTime(secondsLeft)}
            </span>
            <span className="mt-1 text-sm text-muted">
              {running ? (isFocus ? "Stay on one task" : "Relax a little") : "Paused"}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="cursor-pointer rounded-2xl border border-border p-3.5 text-muted hover:bg-surface-2 hover:text-text"
            aria-label="Reset timer"
            title="Reset timer"
          >
            <Icon name="reset" className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={startPause}
            className={`min-w-40 cursor-pointer rounded-2xl px-8 py-3.5 text-lg font-bold text-white transition-opacity hover:opacity-90 ${
              isFocus ? "bg-primary" : "bg-success"
            }`}
          >
            {running ? "Pause" : secondsLeft < total ? "Resume" : "Start"}
          </button>
          <button
            type="button"
            onClick={skip}
            className="cursor-pointer rounded-2xl border border-border p-3.5 text-muted hover:bg-surface-2 hover:text-text"
            aria-label={isFocus ? "Skip to break" : "Skip to focus"}
            title={isFocus ? "Skip to break" : "Skip to focus"}
          >
            <Icon name="skip" className="h-5 w-5" />
          </button>
        </div>

        {/* Sessions today */}
        <p className="mt-6 text-center text-sm text-muted">
          <span className="font-semibold text-text">{sessions}</span> focus session{sessions === 1 ? "" : "s"} done
          today{sessions > 0 && ` · ${sessions * (DURATIONS.focus / 60)} min`}
        </p>
      </section>

      {/* How it works */}
      <section className="mt-8">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-muted">How it works</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {STEPS.map((s, i) => (
            <div key={s.title} className="flex gap-3 rounded-2xl border border-border bg-surface/60 p-4">
              <span className="text-2xl">{s.emoji}</span>
              <div>
                <p className="font-bold">
                  {i + 1}. {s.title}
                </p>
                <p className="text-sm text-muted">{s.text}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-muted">
          The timer keeps running when you switch tabs, and a chime plays when each phase ends.
        </p>
      </section>
    </AppShell>
  );
}
