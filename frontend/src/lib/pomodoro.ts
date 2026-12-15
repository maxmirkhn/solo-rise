export type PomodoroMode = "focus" | "break";

export const DURATIONS: Record<PomodoroMode, number> = {
  focus: 25 * 60,
  break: 5 * 60,
};

const SESSIONS_KEY = "solo-rise-pomodoro-sessions";
const today = () => new Date().toDateString();

export function legacySessions(): number {
  try {
    const s = JSON.parse(localStorage.getItem(SESSIONS_KEY) || "");
    if (s && s.date === today() && typeof s.count === "number") return s.count;
  } catch {
    /* nothing saved yet */
  }
  return 0;
}

export function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
