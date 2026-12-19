import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { api } from "../lib/api";
import { useAuth } from "./AuthContext";
import { Modal } from "../components/Modal";
import { Flame } from "lucide-react";
import { chime } from "../lib/chime";

export type Task = { id: string; title: string; points: number; done: boolean; repeat: "once" | "daily" | "weekly" };
export type Day = {
  date: string;
  earned: number;
  target: number;
  total: number;
  count: number;
  qualified: boolean; // every main task done
  active: boolean; // counts for the streak: a finished round or every planned task
  fixed: boolean;
  rest: boolean;
  ms: number;
};
export type Schedule = Day & { tasks: Task[] };
export type Timer = {
  title: string;
  id?: string;
  date: string;
  remaining: number;
  total: number;
  since: number | null;
  rest: boolean;
  step?: string; // tiny next step, from "I'm stuck"
};
export type Data = {
  version: number;
  transition: boolean;
  reweighted?: boolean; // points by order start today (shown once)
  week: Schedule[];
  history: Day[];
  today: string;
  current: number;
  longest: number;
  // Set the day after a missed day. Times are in milliseconds.
  comeback?: { days: number; ms: number; goal: number; done: boolean; rest: boolean } | null;
  timer: Timer | null;
  later?: { id: string; text: string }[]; // thoughts saved during a round
  now: number;
  sessions: number;
  celebrate: boolean;
  offset: number;
};
type Store = {
  data?: Data;
  error: string;
  busy: boolean;
  send: (action: object) => Promise<boolean>;
  refresh: () => void;
};
const Context = createContext<Store | null>(null);
export const usePlan = () => useContext(Context)!;
export const dateOf = (s: string) => new Date(s + "T12:00:00");
export const shift = (s: string, n: number) => new Date(Date.parse(s) + 86400000 * n).toISOString().slice(0, 10);
export const label = (s: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) =>
  dateOf(s).toLocaleDateString("en-GB", opts);
export const total = (days: Day[]) =>
  days.reduce(
    (a, d) => ({ earned: a.earned + d.earned, target: a.target + d.target, count: a.count + d.count, ms: a.ms + d.ms }),
    { earned: 0, target: 0, count: 0, ms: 0 },
  );
export function weeklyTotal(days: Day[]) {
  const result = total(days);
  return { ...result, target: days.some((d) => d.fixed) ? 120 : result.target };
}
function StreakNumber({ days }: { days: number }) {
  const [value, setValue] = useState(() => (matchMedia("(prefers-reduced-motion: reduce)").matches ? days : days - 1));
  useEffect(() => {
    const id = setTimeout(() => setValue(days), 220);
    return () => clearTimeout(id);
  }, [days]);
  return (
    <h2 key={value}>
      {value} {value === 1 ? "Day" : "Days"}
    </h2>
  );
}
export function PlannerProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  return user ? (
    <StoreProvider key={user.id} id={user.id}>
      {children}
    </StoreProvider>
  ) : (
    children
  );
}
function StoreProvider({ children, id }: { children: ReactNode; id: string }) {
  const { pathname, search } = useLocation();
  const selected = pathname === "/planner" ? new URLSearchParams(search).get("date") : null;
  const path = "/planner" + (selected && /^\d{4}-\d\d-\d\d$/.test(selected) ? "?date=" + selected : "");
  const [data, setData] = useState<Data>(),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [win, setWin] = useState(0);
  const writing = useRef(false),
    seq = useRef(0),
    currentPath = useRef(path);
  currentPath.current = path;
  const key = "planner-update-" + id;
  const refresh = useCallback(async () => {
    if (writing.current) return;
    const request = ++seq.current;
    const requestedPath = currentPath.current;
    try {
      const r = await api<Data>(requestedPath);
      if (request === seq.current && requestedPath === currentPath.current) {
        setData({ ...r, offset: r.now - Date.now() });
        setError("");
      }
    } catch (e) {
      if (request === seq.current && requestedPath === currentPath.current) setError((e as Error).message);
    }
  }, []);
  useEffect(() => {
    // Switching days within the loaded week needs no request.
    if (data?.week.some((d) => d.date === (selected || data.today))) {
      setError("");
      return;
    }
    // Cancel a superseded mount before it starts a second request in Strict Mode.
    const pending = window.setTimeout(refresh, 0);
    return () => window.clearTimeout(pending);
  }, [path, refresh]);
  useEffect(() => {
    const check = (e: StorageEvent) => {
      if (e.key === key) void refresh();
    };
    let local = new Date().toDateString();
    const interval = setInterval(() => {
      const next = new Date().toDateString();
      if (local !== next && !writing.current) {
        local = next;
        void refresh();
      }
    }, 10000);
    window.addEventListener("storage", check);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(interval);
      window.removeEventListener("storage", check);
      window.removeEventListener("focus", refresh);
    };
  }, [key, refresh]);
  useEffect(() => {
    if (!data?.timer?.since || busy) return;
    const timer = setTimeout(
      refresh,
      Math.max(0, data.timer.since + data.timer.remaining - Date.now() - data.offset) + 120,
    );
    return () => clearTimeout(timer);
  }, [data, refresh, busy]);
  // Play a sound when a running round or break reaches zero, on any page
  const ran = useRef(false);
  useEffect(() => {
    const t = data?.timer;
    if (ran.current && t && t.remaining === 0) chime();
    ran.current = !!t?.since;
  }, [data?.timer]);
  async function send(action: object) {
    if (!data || writing.current) return false;
    writing.current = true;
    seq.current++;
    setBusy(true);
    // Reflect the tap immediately. The authoritative response replaces this projection.
    if (
      "kind" in action &&
      action.kind === "check" &&
      "id" in action &&
      "done" in action &&
      typeof action.done === "boolean"
    ) {
      const done = action.done;
      const week = data.week.map((day) => {
        if (day.date !== data.today) return day;
        const tasks = day.tasks.map((t) => (t.id === action.id ? { ...t, done } : t));
        const finished = tasks.filter((t) => t.done);
        return { ...day, tasks, count: finished.length, earned: finished.reduce((n, t) => n + t.points, 0) };
      });
      setData({ ...data, week });
    }
    setError("");
    try {
      const r = await api<Data>(path, { method: "POST", body: { action, version: data.version } });
      if (path === currentPath.current) setData({ ...r, offset: r.now - Date.now() });
      // While a comeback is unfinished the streak isn't safe yet, so don't celebrate it
      if (r.celebrate && !(r.comeback && !r.comeback.done)) setWin(r.current);
      try {
        localStorage.setItem(key, String(r.version));
      } catch {
        /* storage can be blocked in private browsing */
      }
      return true;
    } catch (e) {
      setData(data);
      writing.current = false;
      await refresh();
      setError((e as Error).message);
      return false;
    } finally {
      writing.current = false;
      setBusy(false);
      if (path !== currentPath.current) void refresh();
    }
  }
  return (
    <Context.Provider value={{ data, error, busy, send, refresh }}>
      {children}
      {win > 0 && (
        <Modal title="Streak complete" close={() => setWin(0)}>
          <div className="win">
            <div className="burst">
              <Flame size={56} fill="#ff9837" color="#f37924" />
              {Array.from({ length: 12 }, (_, i) => (
                <i key={i} style={{ transform: "rotate(" + i * 30 + "deg) translateY(-54px)" }} />
              ))}
            </div>
            <StreakNumber days={win} />
            <p>
              {win === 1
                ? "Your first day is complete!"
                : win === 2
                  ? "Your two-day streak is complete!"
                  : "Your " + win + "-day streak is complete!"}
            </p>
            <button className="primary" onClick={() => setWin(0)}>
              Done
            </button>
          </div>
        </Modal>
      )}
    </Context.Provider>
  );
}
