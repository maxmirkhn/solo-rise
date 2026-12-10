// Pomodoro timer store: 25 min focus → 5 min break → focus → ...
// One shared timer for the whole app (lives outside React), so it keeps running
// when you switch pages. Saved in localStorage as an end time, so a reload or
// a sleeping phone doesn't lose time.
//
// Usage in a component:  const p = usePomodoro();  p.mode, p.secondsLeft, p.running
//                        startPause(), reset(), skip(), setMode("break")
import { useSyncExternalStore } from "react";

export type PomodoroMode = "focus" | "break";

export const DURATIONS: Record<PomodoroMode, number> = {
  focus: 25 * 60,
  break: 5 * 60,
};

type Saved = {
  mode: PomodoroMode;
  endsAt: number | null; // when running: time (ms) the phase ends
  left: number; // when paused: seconds left
};

export type PomodoroState = {
  mode: PomodoroMode;
  running: boolean;
  secondsLeft: number;
  total: number; // full length of this phase, for the progress bar
};

const KEY = "solo-rise-pomodoro";

function load(): Saved {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "");
    if (s && (s.mode === "focus" || s.mode === "break") && typeof s.left === "number") return s;
  } catch {
    /* nothing saved yet */
  }
  return { mode: "focus", endsAt: null, left: DURATIONS.focus };
}

let saved = load();
let snapshot = toState();
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

function toState(): PomodoroState {
  const secondsLeft =
    saved.endsAt !== null ? Math.max(0, Math.ceil((saved.endsAt - Date.now()) / 1000)) : saved.left;
  return { mode: saved.mode, running: saved.endsAt !== null, secondsLeft, total: DURATIONS[saved.mode] };
}

function save(next: Saved) {
  saved = next;
  localStorage.setItem(KEY, JSON.stringify(saved));
  update();
}

// Recompute the snapshot; only notify React when something visible changed
function update() {
  const next = toState();
  if (
    next.mode !== snapshot.mode ||
    next.running !== snapshot.running ||
    next.secondsLeft !== snapshot.secondsLeft
  ) {
    snapshot = next;
    listeners.forEach((fn) => fn());
  }
  updateTitle();
}

// Runs every second while anyone is watching
function tick() {
  if (saved.endsAt !== null && Date.now() >= saved.endsAt) {
    // Phase finished → switch and start the next one right away
    const mode: PomodoroMode = saved.mode === "focus" ? "break" : "focus";
    if (saved.mode === "focus") addSession();
    chime();
    save({ mode, endsAt: Date.now() + DURATIONS[mode] * 1000, left: DURATIONS[mode] });
    return;
  }
  update();
}

// ---------- Actions ----------

export function startPause() {
  unlockAudio(); // a button press lets the browser play the chime later
  if (saved.endsAt !== null) {
    save({ ...saved, endsAt: null, left: toState().secondsLeft }); // pause
  } else {
    save({ ...saved, endsAt: Date.now() + saved.left * 1000 }); // start / resume
  }
}

export function reset() {
  save({ mode: "focus", endsAt: null, left: DURATIONS.focus });
}

// Jump to the other phase (paused)
export function skip() {
  setMode(saved.mode === "focus" ? "break" : "focus");
}

// Pick Focus or Break (paused, full length)
export function setMode(mode: PomodoroMode) {
  save({ mode, endsAt: null, left: DURATIONS[mode] });
}

// ---------- Focus sessions finished today ----------

const SESSIONS_KEY = "solo-rise-pomodoro-sessions";
const today = () => new Date().toDateString();

function loadSessions(): number {
  try {
    const s = JSON.parse(localStorage.getItem(SESSIONS_KEY) || "");
    if (s && s.date === today() && typeof s.count === "number") return s.count;
  } catch {
    /* nothing saved yet */
  }
  return 0;
}

function addSession() {
  localStorage.setItem(SESSIONS_KEY, JSON.stringify({ date: today(), count: loadSessions() + 1 }));
}

export function sessionsToday() {
  return loadSessions();
}

// ---------- React hook ----------

function subscribe(fn: () => void) {
  listeners.add(fn);
  if (!timer) timer = setInterval(tick, 1000);
  tick(); // catch up right away (e.g. after a reload)
  return () => {
    listeners.delete(fn);
    if (listeners.size === 0 && timer) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}

export function usePomodoro() {
  return useSyncExternalStore(subscribe, () => snapshot);
}

export function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

// ---------- Tab title: "12:34 Focus · Solo Rise" while running ----------

let baseTitle: string | null = null;
function updateTitle() {
  if (typeof document === "undefined") return;
  if (snapshot.running) {
    if (baseTitle === null) baseTitle = document.title;
    document.title = `${formatTime(snapshot.secondsLeft)} ${snapshot.mode === "focus" ? "Focus" : "Break"} · ${baseTitle}`;
  } else if (baseTitle !== null) {
    document.title = baseTitle;
    baseTitle = null;
  }
}

// ---------- Chime (tiny beep made in code, no sound file) ----------

let audio: AudioContext | null = null;
function unlockAudio() {
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") void audio.resume();
  } catch {
    /* no audio support */
  }
}

function chime() {
  if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  if (!audio) return;
  // Three short rising beeps
  [0, 0.25, 0.5].forEach((delay, i) => {
    const osc = audio!.createOscillator();
    const gain = audio!.createGain();
    const t = audio!.currentTime + delay;
    osc.frequency.value = 660 + i * 110;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.3, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    osc.connect(gain).connect(audio!.destination);
    osc.start(t);
    osc.stop(t + 0.22);
  });
}
