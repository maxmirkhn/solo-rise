// Date helpers. All game days are strings like "2026-12-02" in the USER's timezone.
import type { Request } from "express";

// Today's date in the user's timezone.
// The browser sends its timezone in the "X-Timezone" header (see frontend/src/lib/api.ts).
// This is how quests "reset at midnight" for each user without any timer.
export function todayFor(req: Request, instant = new Date()) {
  const tz = String(req.headers["x-timezone"] ?? "UTC").slice(0, 64);
  const format = (timeZone: string) =>
    // "en-CA" formats dates as YYYY-MM-DD
    new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(instant);
  try {
    return format(tz);
  } catch {
    return format("UTC"); // unknown timezone name → fall back to UTC
  }
}

/* ---------- Day math on "YYYY-MM-DD" strings ---------- */

const DAY_MS = 24 * 60 * 60 * 1000;

// "2026-12-02" → number of ms (at midnight UTC). Using UTC avoids daylight-saving surprises.
const toMs = (date: string) => Date.parse(`${date}T00:00:00Z`);
const fromMs = (ms: number) => new Date(ms).toISOString().slice(0, 10);

// Move a date by N days: addDays("2026-12-02", -1) → "2026-12-01"
export function addDays(date: string, days: number) {
  return fromMs(toMs(date) + days * DAY_MS);
}

// Days between two dates: daysBetween("2026-12-01", "2026-12-03") → 2
export function daysBetween(from: string, to: string) {
  return Math.round((toMs(to) - toMs(from)) / DAY_MS);
}

// The Monday of that date's week — used as a "week id" for the rest-day rule
export function weekOf(date: string) {
  const day = new Date(toMs(date)).getUTCDay(); // 0 = Sunday ... 6 = Saturday
  const sinceMonday = (day + 6) % 7;
  return addDays(date, -sinceMonday);
}
