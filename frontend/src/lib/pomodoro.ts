import { useEffect, useState } from "react";
import { usePlan } from "../context/Planner";

export type PomodoroMode = "focus" | "break";

export const DURATIONS: Record<PomodoroMode, number> = {
  focus: 15 * 60, // short on purpose: easy to start, and over before attention runs out
  break: 5 * 60,
};
export const ROUNDS = 4; // rounds before a long break
export const LONG_BREAK = 15 * 60;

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

// The live countdown. While it runs, the time also shows in the browser tab.
export function useCountdown() {
  const { data } = usePlan();
  const t = data?.timer;
  const [, tick] = useState(0);
  useEffect(() => {
    if (!t?.since) return;
    const id = setInterval(() => tick((x) => x + 1), 500);
    return () => clearInterval(id);
  }, [t?.since]);
  const remaining = t ? Math.max(0, t.remaining - (t.since ? Date.now() + data!.offset - t.since : 0)) : 0;
  const left = Math.ceil(remaining / 1000);
  const title = !t ? "" : t.since ? formatTime(left) + " · " + (t.rest ? "Break" : t.title) : t.remaining ? "" : "Time’s up!";
  useEffect(() => {
    if (!title) return;
    const old = document.title;
    document.title = title;
    return () => {
      document.title = old;
    };
  }, [title]);
  return { left, remaining };
}
