// PomodoroTimer: 25 min focus / 5 min break card.
// Shown in the desktop sidebar, and in a pop-up from the phone top bar.
// The timer itself lives in lib/pomodoro.ts, so it keeps going across pages.
import { formatTime, reset, skip, startPause, usePomodoro } from "../lib/pomodoro";
import Icon from "./Icon";

export default function PomodoroTimer() {
  const { mode, running, secondsLeft, total } = usePomodoro();
  const isFocus = mode === "focus";
  const progress = 1 - secondsLeft / total;

  return (
    <div className="rounded-2xl border border-border bg-surface-2/60 p-4">
      <div className="flex items-center justify-between">
        <span className={`text-xs font-bold tracking-wider uppercase ${isFocus ? "text-primary" : "text-success"}`}>
          {isFocus ? "📚 Focus" : "☕ Break"}
        </span>
        <span className="text-[11px] text-muted">{isFocus ? "25 min study" : "5 min rest"}</span>
      </div>

      <p className="mt-2 text-center font-mono text-4xl font-bold tabular-nums" aria-live="off">
        {formatTime(secondsLeft)}
      </p>

      {/* Progress bar */}
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-border">
        <div
          className={`h-full rounded-full transition-[width] duration-1000 ease-linear ${isFocus ? "bg-primary" : "bg-success"}`}
          style={{ width: `${progress * 100}%` }}
        />
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={startPause}
          className="flex-1 cursor-pointer rounded-xl bg-primary px-3 py-2 text-sm font-bold text-white transition-opacity hover:opacity-90"
        >
          {running ? "Pause" : secondsLeft < total ? "Resume" : "Start"}
        </button>
        <button
          type="button"
          onClick={skip}
          className="cursor-pointer rounded-xl border border-border p-2 text-muted hover:bg-surface-2 hover:text-text"
          aria-label={isFocus ? "Skip to break" : "Skip to focus"}
          title={isFocus ? "Skip to break" : "Skip to focus"}
        >
          <Icon name="skip" className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={reset}
          className="cursor-pointer rounded-xl border border-border p-2 text-muted hover:bg-surface-2 hover:text-text"
          aria-label="Reset timer"
          title="Reset timer"
        >
          <Icon name="reset" className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

// Small button for the phone top bar: timer icon, or the time left while running
export function PomodoroButton({ onClick, open }: { onClick: () => void; open: boolean }) {
  const { mode, running, secondsLeft } = usePomodoro();
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Pomodoro timer"
      aria-expanded={open}
      className={`flex cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-sm font-semibold transition-colors ${
        running
          ? mode === "focus"
            ? "border-primary/40 bg-primary/10 text-primary"
            : "border-success/40 bg-success/10 text-success"
          : "border-border text-muted"
      }`}
    >
      <Icon name="timer" className="h-4 w-4" />
      {running && <span className="font-mono tabular-nums">{formatTime(secondsLeft)}</span>}
    </button>
  );
}
