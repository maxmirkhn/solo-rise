import { randomUUID } from "node:crypto";
import { z } from "zod";
import { addDays, weekOf, daysBetween } from "./today";

const date = z.iso.date().refine((d) => d >= "0001-01-08" && d <= "9999-12-24");
const fields = { title: z.string().trim().min(1).max(160), points: z.union([z.literal(0), z.literal(5)]).optional() };
const repeat = z.enum(["once", "daily", "weekly"]);
export const action = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("save"), date, id: z.string().optional(), to: date, repeat, ...fields }),
  z.object({ kind: z.literal("remove"), date, id: z.string(), series: z.boolean() }),
  z.object({ kind: z.literal("order"), date, id: z.string(), delta: z.union([z.literal(-1), z.literal(1)]) }),
  z.object({ kind: z.literal("check"), date, id: z.string(), done: z.boolean(), finish: z.boolean().optional() }),
  z.object({ kind: z.literal("copy"), date, to: date, week: z.boolean() }),
  z.object({
    kind: z.literal("start"),
    id: z.string().optional(),
    seconds: z.number().int().min(60).max(86400),
    rest: z.boolean(),
  }),
  // "I'm stuck" help: a tiny next step for this round, and thoughts saved for later
  z.object({ kind: z.literal("step"), text: fields.title }),
  z.object({ kind: z.literal("park"), text: fields.title }),
  z.object({ kind: z.literal("unpark"), id: z.string() }),
  // One-time setup: up to four tasks, hardest first, that repeat Monday to Saturday (or just today)
  z.object({ kind: z.literal("setup"), titles: z.array(fields.title).min(1).max(4), daily: z.boolean() }),
  z.object({ kind: z.enum(["pause", "resume", "stop", "skip", "reset"]) }),
]);
type Task = { id: string; title: string; points: number; done: boolean };
type Rule = Omit<Task, "done"> & { workdays?: boolean; start: string; until?: string; repeat: "daily" | "weekly" };
type Timer = {
  id?: string;
  title: string;
  step?: string;
  rest: boolean;
  remaining: number;
  total: number;
  since: number | null;
  date: string;
};
export type Plan = {
  version: number;
  start: string;
  scoringFrom?: string;
  upgraded?: boolean;
  // From this date points follow the order of the main tasks (WEIGHTS). Earlier days keep 5 per task.
  weightFrom?: string;
  reweighted?: boolean;
  rules: Rule[];
  days: Record<string, Task[]>;
  celebrated: string[];
  focus: Record<string, number>;
  sessions: Record<string, number>;
  timer: Timer | null;
  later?: { id: string; text: string }[];
};
export function createPlan(today: string): Plan {
  const start = weekOf(today);
  return {
    version: 0,
    start: today,
    scoringFrom: start,
    weightFrom: start,
    rules: [], // everyone adds their own tasks
    days: {},
    celebrated: [],
    focus: {},
    sessions: {},
    timer: null,
  };
}
// Only modified dates need a snapshot. Untouched dates inherit the rules active on that date.
const sunday = (d: string) => new Date(d).getUTCDay() === 0;
function rawTasks(p: Plan, date: string): Task[] {
  return (
    p.days[date] ??
    p.rules
      .filter(
        (r) =>
          r.start <= date &&
          (!r.workdays || !sunday(date)) &&
          (!r.until || date < r.until) &&
          (r.repeat === "daily" || daysBetween(r.start, date) % 7 === 0),
      )
      .map(({ id, title, points }) => ({ id, title, points, done: false }))
  );
}
// Every day is worth 20 points, split by order: the top task is the hardest, so it earns the most.
// 1 task = 20 · 2 = 12+8 · 3 = 10+6+4 · 4 = 8+6+4+2. A fifth task is the Bonus (0 points).
export const WEIGHTS = [[20], [12, 8], [10, 6, 4], [8, 6, 4, 2]];
// Old rows keep their original rewards. Derive scores without rewriting the stored task definitions.
// Materializing an edited day also pins its bonus identity, even if the user reorders it.
// Stored points only mark main (> 0) or Bonus (0); the score comes from the position.
export function tasks(p: Plan, date: string): Task[] {
  const rows = rawTasks(p, date);
  if (!p.scoringFrom || date < p.scoringFrom) return rows;
  const weights = p.weightFrom && date >= p.weightFrom ? WEIGHTS[Math.min(4, rows.filter((t) => t.points > 0).length) - 1] : null;
  let slot = 0;
  return rows.map((t) => {
    const main = t.points > 0 && slot < 4;
    const points = main ? (weights ? weights[slot] : 5) : 0;
    if (main) slot++;
    return { ...t, points };
  });
}
const capacityMessage =
  "Your day is full. You can plan four main tasks and one Bonus. Move a task to another day first.";
function checkCapacity(rows: Task[]) {
  ensure(rows.length <= 5, capacityMessage);
  ensure(
    rows.filter((t) => t.points > 0).length <= 4,
    "Four main tasks are already planned. Only a zero-point Bonus can be added.",
  );
  ensure(rows.filter((t) => !t.points).length <= 1, "There’s already a Bonus on this day.");
}
// Between rule boundaries the schedule repeats weekly. Check each weekday in each interval,
// plus every explicitly edited date, so even a distant conflicting repeat is caught.
function validateSeries(p: Plan, start: string, repeat: "daily" | "weekly") {
  const edges = new Set([
    start,
    ...p.rules.flatMap((r) => (r.until ? [r.start, r.until] : [r.start])).filter((d) => d >= start),
  ]);
  const occurs = (d: string) =>
    d >= start && (sunday(start) || !sunday(d)) && (repeat === "daily" || daysBetween(start, d) % 7 === 0);
  for (const edge of edges)
    for (let i = 0; i < 7; i++) {
      const d = addDays(edge, i);
      if (occurs(d)) checkCapacity(rawTasks({ ...p, days: {} }, d));
    }
  for (const [d, items] of Object.entries(p.days)) if (occurs(d)) checkCapacity(items);
}
const ROUND_MS = 5 * 60000; // shortest finished round that counts for the streak
const COMEBACK_MS = 30 * 60000; // focus time that saves a streak after one missed day
function summary(p: Plan, date: string) {
  const fixed = !!p.scoringFrom && date >= p.scoringFrom,
    rest = fixed && sunday(date);
  const list = tasks(p, date),
    done = list.filter((t) => t.done);
  const sum = (ts: Task[]) => ts.reduce((n, t) => n + t.points, 0);
  const ms = p.focus[date] ?? 0;
  const qualified = fixed ? !rest && sum(done) === 20 : list.length > 0 && list.length === done.length;
  return {
    date,
    rest,
    fixed,
    target: fixed ? (rest ? 0 : 20) : sum(list),
    earned: rest ? 0 : sum(done),
    count: done.length,
    total: list.length,
    qualified, // every main task done
    // Counts for the streak: everything planned is done (even if it's one task), or one finished round
    active: qualified || (!rest && ((list.length > 0 && done.length === list.length) || (!!p.sessions[date] && ms >= ROUND_MS))),
    ms,
  };
}
export function snapshot(p: Plan, today: string, anchor: string, now: number) {
  const monday = weekOf(anchor);
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(monday, i);
    return {
      ...summary(p, date),
      tasks: tasks(p, date).map((t) => ({
        ...t,
        points: p.scoringFrom && date >= p.scoringFrom && sunday(date) ? 0 : t.points,
        repeat: p.rules.find((r) => r.id === t.id && (!r.until || date < r.until))?.repeat ?? "once",
      })),
    };
  });
  const history = [];
  // One missed day pauses the streak. Focusing for 30 minutes on the next working day continues it.
  let run = 0,
    longest = 0,
    missed = false;
  let comeback: { days: number; ms: number; goal: number; done: boolean; rest: boolean } | null = null;
  for (let d = p.start < today ? p.start : today; d <= today; d = addDays(d, 1)) {
    const day = summary(p, d);
    history.push(day);
    const saved = missed && !day.rest && day.ms >= COMEBACK_MS;
    if (missed && d === today)
      comeback = { days: run + (saved ? 1 : 0), ms: day.ms, goal: COMEBACK_MS, done: saved, rest: day.rest };
    if (day.rest) continue;
    if (saved || (day.active && !missed)) {
      run++;
      missed = false;
    } else if (d !== today) {
      if (missed) {
        // The comeback day is over without 30 minutes: start again
        run = day.active ? 1 : 0;
        missed = false;
      } else missed = run > 0;
    }
    longest = Math.max(longest, run);
  }
  return {
    today,
    transition: p.scoringFrom === today && !!p.upgraded,
    reweighted: p.weightFrom === today && !!p.reweighted,
    week,
    history,
    current: run,
    longest,
    comeback,
    version: p.version,
    timer: p.timer,
    later: p.later ?? [],
    now,
    sessions: p.sessions[today] ?? 0,
  };
}
export class Conflict extends Error {}
function ensure(ok: unknown, msg = "This plan has changed. Please try again."): asserts ok {
  if (!ok) throw new Conflict(msg);
}

// Settle a running interval exactly once under the account row lock. Split at local midnight.
export function settle(p: Plan, now: number, dayAt: (ms: number) => string, force = false) {
  const t = p.timer;
  if (!t || t.since === null || (!force && now < t.since + t.remaining)) return false;
  const end = Math.min(now, t.since + t.remaining);
  let start = t.since;
  if (!t.rest) {
    while (start < end) {
      const date = dayAt(start);
      let boundary = end;
      if (dayAt(end - 1) !== date) {
        let lo = start,
          hi = end;
        while (hi - lo > 1) {
          const m = Math.floor((lo + hi) / 2);
          if (dayAt(m) === date) lo = m;
          else hi = m;
        }
        boundary = hi;
      }
      p.focus[date] = (p.focus[date] ?? 0) + boundary - start;
      start = boundary;
    }
    if (end === t.since + t.remaining) {
      const d = dayAt(end - 1);
      p.sessions[d] = (p.sessions[d] ?? 0) + 1;
    }
  }
  t.remaining = Math.max(0, t.remaining - Math.max(0, end - t.since));
  t.since = null;
  return true;
}
export function apply(p: Plan, a: z.infer<typeof action>, today: string, now: number, dayAt: (ms: number) => string) {
  // A rejected recurring change must leave the source and every destination untouched.
  const draft = structuredClone(p);
  const celebrate = mutate(draft, a, today, now, dayAt);
  Object.assign(p, draft);
  return celebrate;
}
function mutate(p: Plan, a: z.infer<typeof action>, today: string, now: number, dayAt: (ms: number) => string) {
  if (today < p.start) p.start = today;
  if (a.kind === "start") {
    // A break can be skipped by starting the next round
    ensure(!p.timer?.remaining || p.timer.rest, "Stop your current session first.");
    const task = tasks(p, today).find((t) => t.id === a.id);
    ensure(!a.id || (task && !task.done));
    p.timer = {
      id: a.id,
      date: today,
      title: task?.title ?? (a.rest ? "Break" : "Focus"),
      // Keep the tiny step while working on the same task
      step: a.id && p.timer?.id === a.id ? p.timer.step : undefined,
      total: a.seconds * 1000,
      remaining: a.seconds * 1000,
      since: now,
      rest: a.rest,
    };
    return false;
  }
  if (a.kind === "step") {
    ensure(p.timer);
    p.timer.step = a.text;
    return false;
  }
  if (a.kind === "park") {
    const later = p.later ?? [];
    ensure(later.length < 50, "Your list for later is full. Remove something first.");
    p.later = [...later, { id: randomUUID(), text: a.text }];
    return false;
  }
  if (a.kind === "unpark") {
    p.later = (p.later ?? []).filter((x) => x.id !== a.id);
    return false;
  }
  if (a.kind === "setup") {
    // Only for an empty day, so it never mixes with an existing plan
    ensure(!tasks(p, today).length, "Your day already has tasks. Add more with Add task.");
    const items = a.titles.map((title) => ({ id: randomUUID(), title, points: 5, done: false }));
    if (!a.daily) {
      p.days[today] = items;
      return false;
    }
    for (const t of items) {
      // Monday to Saturday: Sunday stays a rest day, even when you set up on a Sunday
      p.rules.push({ id: t.id, title: t.title, points: 5, start: today, repeat: "daily", workdays: true });
      for (const key of Object.keys(p.days))
        if (key > today && !sunday(key)) p.days[key].push({ ...t, done: false });
    }
    if (!sunday(today)) p.days[today] = items.map((t) => ({ ...t }));
    validateSeries(p, today, "daily");
    return false;
  }
  if (a.kind === "reset" || a.kind === "skip") {
    const t = p.timer;
    ensure(t);
    settle(p, now, dayAt, true);
    const rest = a.kind === "skip" ? !t.rest : t.rest;
    const total = a.kind === "skip" ? (rest ? 300000 : 1500000) : t.total;
    p.timer = {
      ...t,
      ...(a.kind === "skip" ? { id: undefined, step: undefined, title: rest ? "Break" : "Focus", date: today } : {}),
      rest,
      since: null,
      total,
      remaining: total,
    };
    return false;
  }
  if (a.kind === "pause" || a.kind === "stop" || a.kind === "resume") {
    ensure(p.timer);
    if (a.kind === "resume") {
      ensure(p.timer.remaining && p.timer.since === null);
      p.timer.since = now;
    } else {
      settle(p, now, dayAt, true);
      if (a.kind === "stop") p.timer = null;
    }
    return false;
  }
  if (!("date" in a)) return false;
  const d = a.date;
  const editable = (s: string) => ensure(s >= today, "Past plans are read-only.");
  const list = (s: string) => (p.days[s] = tasks(p, s));
  if (a.kind === "copy") {
    ensure(!a.week || addDays(a.to, 6) >= today, "Select a current or future week.");
    ensure(d >= weekOf(p.start), "No earlier plan to copy.");
    const copies = Array.from({ length: a.week ? 7 : 1 }, (_, i) =>
      tasks(p, addDays(d, i)).map((t, index) => ({
        ...t,
        points: t.points && (addDays(d, i) >= p.scoringFrom! || index < 4) ? 5 : 0,
        id: randomUUID(),
        done: false,
      })),
    );
    copies.forEach((items, i) => {
      const dest = addDays(a.to, i);
      if (a.week && dest < today) return;
      editable(dest);
      ensure(!tasks(p, dest).some((t) => t.done), "Choose a destination without completed work.");
      ensure(!(p.timer?.id && p.timer.date === dest), "Stop your focus session before replacing this day.");
      checkCapacity(items);
      p.days[dest] = items;
    });
    return false;
  }
  editable(d);
  const items = list(d),
    i = items.findIndex((t) => t.id === a.id),
    t = items[i];
  if (a.kind === "check") {
    ensure(d === today && t);
    if (a.finish && p.timer?.id === a.id) {
      settle(p, now, dayAt, true);
      p.timer = null;
    }
    t.done = a.done;
    if (a.done && t.points > 0 && summary(p, d).qualified && !p.celebrated.includes(d)) {
      p.celebrated.push(d);
      return true;
    }
  } else if (a.kind === "order") {
    ensure(t && items[i + a.delta]);
    items.splice(i, 1);
    items.splice(i + a.delta, 0, t);
  } else {
    if (a.id) ensure(t);
    if (t && p.timer?.id === t.id && p.timer.date === d) {
      ensure(
        a.kind === "save" && a.to === d && a.repeat === "once",
        "Stop your focus session before changing its schedule.",
      );
      p.timer.title = a.title;
    }
    if (a.kind === "save") {
      editable(a.to);
      ensure(!t?.done || a.to === d, "Undo before moving a completed task.");
    }
    const series = a.kind === "remove" ? a.series : a.repeat !== "once";
    if (t && series) {
      const rule = p.rules.find((r) => r.id === t.id);
      if (rule) rule.until = d;
      for (const key of Object.keys(p.days))
        if (key > d) p.days[key] = p.days[key].filter((x) => x.id !== t.id || x.done);
    }
    if (t) items.splice(i, 1);
    if (a.kind === "save") {
      const id = series || a.to !== d || !t ? randomUUID() : t.id;
      const dest = a.to === d ? items : list(a.to);
      const sameDay = !!t && a.to === d;
      const points = sameDay ? t.points : t?.points === 0 ? 0 : dest.filter((x) => x.points > 0).length >= 4 ? 0 : 5;
      ensure(
        a.points === undefined || a.points === (sunday(a.to) ? 0 : points),
        "Scores are automatic: the order of your tasks sets their points. Bonus tasks earn none.",
      );
      const next = { id, title: a.title, points, done: t?.done ?? false };
      if (!sameDay) checkCapacity([...dest, next]);
      dest.splice(t && a.to === d ? i : dest.length, 0, next);
      if (a.repeat !== "once") {
        p.rules.push({ id, title: a.title, points, start: a.to, repeat: a.repeat, workdays: !sunday(a.to) });
        for (const key of Object.keys(p.days))
          if (
            key > a.to &&
            (sunday(a.to) || !sunday(key)) &&
            (a.repeat === "daily" || daysBetween(a.to, key) % 7 === 0)
          )
            p.days[key].push({ ...next, done: false });
        validateSeries(p, a.to, a.repeat);
      }
    }
  }
  return false;
}
