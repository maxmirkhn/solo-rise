import test from "node:test";
import assert from "node:assert/strict";
import { apply, action, createPlan, snapshot, settle, tasks, Conflict } from "./src/planner";
import { addDays } from "./src/today";
const date = "2026-12-14",
  tomorrow = addDays(date, 1);
function setup() {
  const p = createPlan(date);
  // New plans are empty. These tests use four daily main tasks.
  p.rules = ["One", "Two", "Three", "Four"].map((title) => ({
    title,
    id: title,
    start: date,
    repeat: "daily",
    workdays: true,
    points: 5,
  }));
  const read = (day = date) => snapshot(p, day, day, 0);
  const write = (input: object, day = date, now = 0) => apply(p, action.parse(input), day, now, () => day);
  const check = (i: number, day = date, done = true) =>
    write({ kind: "check", date: day, id: tasks(p, day)[i].id, done }, day);
  const complete = (d = date) => tasks(p, d).map((_, i) => check(i, d));
  return { p, read, write, check, complete };
}
test("starter week, repeated completion and undo", () => {
  const { read, check } = setup();
  assert.equal(
    read().week.reduce((s, d) => s + d.target, 0),
    120,
  );
  assert.equal(read().current, 0);
  check(0);
  check(0);
  assert.equal(read().week[0].earned, 8); // the top task is worth the most
  assert.equal(read().current, 0);
  check(0, date, false);
  assert.equal(read().week[0].earned, 0);
});
test("one celebration per day, undo, consecutive dates, gap and longest streak", () => {
  const { read, complete, check } = setup();
  assert.deepEqual(complete(), [false, false, false, true]);
  check(3, date, false);
  assert.equal(read().current, 0);
  assert.equal(check(3), false);
  assert.equal(complete(tomorrow).filter(Boolean).length, 1);
  assert.equal(read(tomorrow).current, 2);
  const afterGap = addDays(date, 3);
  assert.equal(read(afterGap).current, 2); // paused, can still be saved today
  complete(afterGap);
  assert.equal(read(addDays(afterGap, 1)).current, 1); // not saved: a new streak
  assert.equal(read(afterGap).longest, 2);
});
test("empty day cannot qualify", () => {
  const { write, read } = setup();
  for (const t of read().week[0].tasks) write({ kind: "remove", id: t.id, date, series: false });
  assert.equal(read().week[0].qualified, false);
  assert.equal(read().week[1].target, 20);
});
test("future edits, weekly repeats, copies and past work", () => {
  const { read, write, complete } = setup();
  complete();
  write({ kind: "save", title: "Practice", date: tomorrow, to: tomorrow, points: 0, repeat: "weekly" });
  assert.equal(read().week[1].target, 20);
  assert.equal(read(addDays(date, 7)).week[1].target, 20);
  assert.equal(read().week[0].earned, 20);
  write({ kind: "copy", date, to: tomorrow, week: false });
  assert.equal(read().week[1].earned, 0);
  assert.equal(read().week[1].target, 20);
  assert.throws(() => write({ kind: "copy", date: tomorrow, to: date, week: false }), Conflict);
  assert.throws(
    () => write({ kind: "save", date, to: date, title: "X", points: 5, repeat: "daily" }, tomorrow),
    Conflict,
  );
});
test("focus excludes pauses, splits at midnight, expires once and never completes work", () => {
  const { write, p, read } = setup();
  write({ kind: "start", seconds: 60, id: read().week[0].tasks[0].id, rest: false });
  assert.throws(() => write({ kind: "start", seconds: 60, rest: false }), Conflict);
  write({ kind: "pause" }, date, 10000);
  write({ kind: "resume" }, date, 20000);
  const local = (ms: number) => (ms < 40000 ? date : tomorrow);
  assert.equal(settle(p, 80000, local), true);
  assert.equal(settle(p, 90000, local), false);
  assert.deepEqual(p.focus, { [date]: 30000, [tomorrow]: 30000 });
  assert.equal(read(tomorrow).week[0].earned, 0);
  assert.equal(read(tomorrow).sessions, 1);
});

test("a Bonus keeps its identity through reordering and never affects points or eligibility", () => {
  const { write, read, check } = setup();
  const save = { kind: "save", date, to: date, title: "Stretch", repeat: "once" };
  assert.throws(() => write({ ...save, points: 5 }), Conflict);
  write(save);
  assert.throws(() => write(save), Conflict);
  write({ kind: "order", date, id: read().week[0].tasks[4].id, delta: -1 });
  check(3);
  assert.equal(read().week[0].earned, 0);
  for (const i of [0, 1, 2, 4]) check(i);
  assert.equal(read().week[0].earned, 20);
  check(3, date, false);
  assert.equal(read().current, 1);
  check(0, date, false);
  assert.equal(read().current, 0);
  assert.equal(read().week[0].earned, 12); // 20 minus the top task's 8
});
test("Saturday, rest Sunday, Monday", () => {
  const { read, complete, write, check } = setup();
  const sat = addDays(date, 5),
    sun = addDays(date, 6),
    mon = addDays(date, 7);
  complete(sat);
  assert.equal(read(sun).current, 1);
  write({ kind: "save", date: sun, to: sun, title: "Walk", repeat: "once" }, sun);
  assert.equal(check(0, sun), false);
  assert.equal(read(sun).week[6].earned, 0);
  assert.equal(read(sun).current, 1);
  assert.equal(read(mon).current, 1);
  assert.equal(complete(mon).filter(Boolean).length, 1);
  assert.equal(read(mon).current, 2);
});
test("legacy totals and overflow survive cutover", () => {
  const { p, read, check } = setup();
  p.scoringFrom = tomorrow;
  p.weightFrom = addDays(date, 2); // this test is about the earlier 5-point cutover
  p.rules[0].points = 9;
  check(0);
  p.days[tomorrow] = Array.from({ length: 6 }, (_, i) => ({
    id: String(i),
    points: 7,
    title: "Saved " + i,
    done: true,
  }));
  const before = JSON.stringify(p);
  assert.equal(read(tomorrow).history[0].earned, 9);
  assert.deepEqual(
    read(tomorrow).week[1].tasks.map((t) => t.points),
    [5, 5, 5, 5, 0, 0],
  );
  assert.equal(JSON.stringify(p), before);
});
test("reject bad input, future recurring conflicts and excessive copies", () => {
  const { p, write } = setup();
  const save = { kind: "save", date, to: date, title: "Stretch", repeat: "daily" };
  for (const bad of [
    { ...save, title: " " },
    { ...save, points: 8 },
    ...[0, -1, 59, 86401, 60.5].map((seconds) => ({ kind: "start", seconds, rest: false })),
  ])
    assert.equal(action.safeParse(bad).success, false);
  write({ ...save, date: tomorrow, to: tomorrow, repeat: "once" });
  const before = JSON.stringify(p);
  assert.throws(() => write(save), Conflict);
  assert.equal(JSON.stringify(p), before);
  p.days[date] = [...tasks(p, tomorrow), { id: "extra", title: "Extra", done: false, points: 0 }];
  assert.throws(() => write({ kind: "copy", date, to: tomorrow, week: false }), Conflict);
});
test("a tiny step lasts across breaks, breaks can be skipped and thoughts are saved for later", () => {
  const { p, read, write } = setup();
  const [first, second] = tasks(p, date);
  assert.throws(() => write({ kind: "step", text: "Read it" }), Conflict);
  write({ kind: "start", seconds: 60, id: first.id, rest: false });
  write({ kind: "step", text: "Read it" });
  settle(p, 60000, () => date);
  write({ kind: "start", seconds: 300, id: first.id, rest: true }, date, 60000);
  write({ kind: "start", seconds: 60, id: first.id, rest: false }, date, 61000);
  assert.equal(p.timer?.step, "Read it");
  assert.equal(p.timer?.rest, false);
  assert.equal(p.focus[date], 60000); // the skipped break adds no focus time
  write({ kind: "stop" }, date, 61000);
  write({ kind: "start", seconds: 60, id: second.id, rest: false }, date, 61000);
  assert.equal(p.timer?.step, undefined);

  write({ kind: "park", text: " Update resume " });
  assert.equal(read().later[0].text, "Update resume");
  write({ kind: "unpark", id: read().later[0].id });
  assert.deepEqual(read().later, []);
  assert.equal(action.safeParse({ kind: "park", text: "  " }).success, false);
});
test("one round keeps the streak, one missed day can be saved with 30 minutes, two cannot", () => {
  const { p, read } = setup();
  const minute = 60000;
  const study = (d: string, minutes: number) => {
    p.focus[d] = minutes * minute;
    p.sessions[d] = 1;
  };
  const day = (n: number) => addDays(date, n); // 0 = Monday
  study(day(0), 4);
  assert.equal(read(day(0)).current, 0); // shorter than 5 minutes
  study(day(0), 5);
  study(day(1), 15);
  assert.equal(read(day(1)).current, 2);
  assert.equal(read(day(1)).comeback, null);
  assert.equal(read(day(2)).current, 2); // today isn't missed yet

  // Wednesday missed, Thursday is the comeback day
  assert.deepEqual(read(day(3)).comeback, { days: 2, ms: 0, goal: 30 * minute, done: false, rest: false });
  study(day(3), 15);
  assert.equal(read(day(3)).comeback?.done, false);
  assert.equal(read(day(4)).current, 1); // 15 minutes starts a new streak
  study(day(3), 30);
  assert.deepEqual(read(day(3)).comeback, { days: 3, ms: 30 * minute, goal: 30 * minute, done: true, rest: false });
  assert.equal(read(day(4)).current, 3);
  assert.equal(read(day(4)).comeback, null);

  // Friday and Saturday missed: gone
  assert.equal(read(day(5)).current, 3);
  assert.equal(read(day(7)).current, 0);
  assert.equal(read(day(7)).comeback, null);

  // Only Saturday missed: Sunday rests and Monday can save it
  study(day(4), 15);
  assert.equal(read(day(6)).comeback?.rest, true);
  study(day(7), 30);
  assert.equal(read(day(7)).current, 5);
  assert.equal(read(day(7)).longest, 5);
});
test("a new plan is empty and finishing your own short list keeps the streak", () => {
  const p = createPlan(date);
  const read = (day = date) => snapshot(p, day, day, 0);
  const write = (input: object) => apply(p, action.parse(input), date, 0, () => date);
  assert.equal(read().week.every((d) => d.total === 0), true);
  assert.equal(read().current, 0);
  write({ kind: "save", date, to: date, title: "Read 10 pages", repeat: "daily" });
  write({ kind: "save", date, to: date, title: "Call mom", repeat: "once" });
  assert.deepEqual(tasks(p, tomorrow).map((t) => t.title), ["Read 10 pages"]);
  const [first, second] = tasks(p, date);
  write({ kind: "check", date, id: first.id, done: true });
  assert.equal(read().current, 0);
  write({ kind: "check", date, id: second.id, done: true });
  assert.equal(read().current, 1);
  assert.equal(read().week[0].earned, 20); // two tasks: 12 + 8
});
test("points follow the order: 20 a day, split from hardest to lightest", () => {
  const p = createPlan(date);
  const write = (input: object) => apply(p, action.parse(input), date, 0, () => date);
  const points = () => tasks(p, date).map((t) => t.points);
  const expected = [[20], [12, 8], [10, 6, 4], [8, 6, 4, 2], [8, 6, 4, 2, 0]];
  for (const [i, title] of ["A", "B", "C", "D", "Bonus"].entries()) {
    write({ kind: "save", date, to: date, title, repeat: "once" });
    assert.deepEqual(points(), expected[i]);
  }
  // Moving a task up makes it worth more; the day still totals 20
  write({ kind: "order", date, id: tasks(p, date)[2].id, delta: -1 });
  assert.deepEqual(tasks(p, date).map((t) => t.title + ":" + t.points), ["A:8", "C:6", "B:4", "D:2", "Bonus:0"]);
  // Finishing every main task completes the day, whatever the number of tasks
  for (const t of tasks(p, date)) if (t.points) write({ kind: "check", date, id: t.id, done: true });
  assert.equal(snapshot(p, date, date, 0).week[0].earned, 20);
  assert.equal(snapshot(p, date, date, 0).week[0].qualified, true);
});
test("existing plans switch to points by order from a date; earlier days keep 5 per task", () => {
  const { p, read, check } = setup();
  p.weightFrom = tomorrow;
  check(0);
  assert.deepEqual(tasks(p, date).map((t) => t.points), [5, 5, 5, 5]);
  assert.deepEqual(tasks(p, tomorrow).map((t) => t.points), [8, 6, 4, 2]);
  assert.equal(read(tomorrow).history[0].earned, 5);
});
test("one-time setup repeats Monday to Saturday, never on a busy day", () => {
  const p = createPlan(date);
  const write = (input: object, day = date) => apply(p, action.parse(input), day, 0, () => day);
  assert.throws(() => action.parse({ kind: "setup", titles: [], daily: true }));
  assert.throws(() => action.parse({ kind: "setup", titles: ["1", "2", "3", "4", "5"], daily: true }));
  write({ kind: "setup", titles: ["DSA problem", "Backend", "English"], daily: true });
  const sun = addDays(date, 6);
  for (const d of [date, tomorrow, addDays(date, 5), addDays(date, 7)])
    assert.deepEqual(tasks(p, d).map((t) => t.title + ":" + t.points), ["DSA problem:10", "Backend:6", "English:4"]);
  assert.equal(snapshot(p, sun, sun, 0).week[6].total, 0); // Sunday stays free
  assert.throws(() => write({ kind: "setup", titles: ["Again"], daily: true }), Conflict);
  // Only today
  const q = createPlan(date);
  apply(q, action.parse({ kind: "setup", titles: ["Just today"], daily: false }), date, 0, () => date);
  assert.deepEqual(tasks(q, date).map((t) => t.points), [20]);
  assert.equal(tasks(q, tomorrow).length, 0);
});
