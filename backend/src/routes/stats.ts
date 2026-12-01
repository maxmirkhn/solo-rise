// Stats routes — mounted under /api/stats (see index.ts). Needs a logged-in user.
//   GET /   → { stats: { strength: 12, ... }, streak: { current, longest, doneToday, restUsedThisWeek } }
//
// Nothing new is stored: everything is calculated from QuestCompletion (P4).
import { Router } from "express";
import { prisma } from "../db";
import { requireAuth } from "../auth";
import { addDays, daysBetween, todayFor, weekOf } from "../today";

const router = Router();
router.use(requireAuth);

const STATS = ["strength", "intelligence", "discipline", "creativity", "consistency"] as const;
const XP_PER_STAT_POINT = 10; // 20 XP quest → +2 points

/* =====================================================================
   STREAK RULES
   - A day is "active" if at least 1 quest was completed that day.
   - Streak = active days in a row. Today still counts as "in progress" until midnight.
   - Rest day (P5 idea #3): ONE missed day per week (Mon–Sun) is forgiven,
     if you were active the day before it. Two missed days in a row always break it.
     A rest day keeps the streak alive but doesn't add to it.
   ===================================================================== */

export function computeStreak(activeDates: string[], today: string) {
  const active = new Set(activeDates);
  const doneToday = active.has(today);

  /* ---------- Current streak: walk backwards from today ---------- */
  let current = 0;
  const usedRestWeeks = new Set<string>();
  const restDays: string[] = [];
  // If today isn't done yet, start from yesterday (you still have until midnight)
  let day = doneToday ? today : addDays(today, -1);

  while (true) {
    if (active.has(day)) {
      current++;
      day = addDays(day, -1);
      continue;
    }
    // Missed day → forgive it if the day before was active and this week's rest day is unused
    const dayBefore = addDays(day, -1);
    if (active.has(dayBefore) && !usedRestWeeks.has(weekOf(day))) {
      usedRestWeeks.add(weekOf(day));
      restDays.push(day);
      day = dayBefore;
      continue;
    }
    break; // streak ends here
  }

  /* ---------- Longest streak: walk forwards through all active days ---------- */
  const sorted = [...active].sort(); // "YYYY-MM-DD" strings sort correctly as text
  let longest = 0;
  let run = 0;
  let runRestWeeks = new Set<string>();
  sorted.forEach((date, i) => {
    if (i === 0) {
      run = 1;
    } else {
      const missed = daysBetween(sorted[i - 1], date) - 1; // days skipped between two active days
      const missedDay = addDays(sorted[i - 1], 1);
      if (missed === 0) {
        run++;
      } else if (missed === 1 && !runRestWeeks.has(weekOf(missedDay))) {
        runRestWeeks.add(weekOf(missedDay)); // rest day
        run++;
      } else {
        run = 1; // streak broken, start a new one
        runRestWeeks = new Set();
      }
    }
    longest = Math.max(longest, run);
  });

  return {
    current,
    longest: Math.max(longest, current),
    doneToday,
    restUsedThisWeek: restDays.some((d) => weekOf(d) === weekOf(today)),
  };
}

/* ---------- Stats + streak for one user (also used by achievements.ts) ---------- */
export async function getStatsAndStreak(userId: string, today: string) {
  const [xpByStat, days] = await Promise.all([
    // Total XP per stat, e.g. [{ stat: "strength", _sum: { xp: 120 } }, ...]
    prisma.questCompletion.groupBy({ by: ["stat"], where: { userId }, _sum: { xp: true } }),
    // Every day with at least one completion (distinct = no duplicates)
    prisma.questCompletion.findMany({ where: { userId }, distinct: ["date"], select: { date: true } }),
  ]);

  // Start every stat at 0, then fill in what we found
  const stats = Object.fromEntries(STATS.map((s) => [s, 0])) as Record<(typeof STATS)[number], number>;
  for (const row of xpByStat) {
    if (row.stat in stats) stats[row.stat as keyof typeof stats] = Math.floor((row._sum.xp ?? 0) / XP_PER_STAT_POINT);
  }

  return {
    stats,
    streak: computeStreak(
      days.map((d) => d.date),
      today,
    ),
  };
}

/* ---------- GET / ---------- */
router.get("/", async (req, res) => {
  res.json(await getStatsAndStreak(req.userId!, todayFor(req)));
});

export default router;
