// Progress routes — mounted under /api/progress (see index.ts). Needs a logged-in user.
//   GET / → {
//     week:      last 7 days [{ date, xp, quests, perfect }]   (for the bar chart)
//     thisWeekXp, lastWeekXp                                 (compare with the 7 days before)
//     history:   last 14 days with activity [{ date, items: [{ id, title, stat, xp }], bonusXp }]
//     yesterday: { quests, xp, topStat: { stat, points } | null }   (P7 idea: "Yesterday you…")
//   }
// Nothing new is stored: built from QuestCompletion + DailyBonus.
import { Router } from "express";
import { prisma } from "../db";
import { requireAuth } from "../auth";
import { addDays, todayFor } from "../today";

const router = Router();
router.use(requireAuth);

const XP_PER_STAT_POINT = 10;

router.get("/", async (req, res) => {
  const userId = req.userId!;
  const today = todayFor(req);
  const from = addDays(today, -13); // 14 days: this week + last week

  // "YYYY-MM-DD" strings compare correctly as text, so gte works for dates
  const [completions, bonuses] = await Promise.all([
    prisma.questCompletion.findMany({
      where: { userId, date: { gte: from } },
      orderBy: { createdAt: "desc" }, // newest first
      select: { id: true, stat: true, xp: true, date: true, quest: { select: { title: true } } },
    }),
    prisma.dailyBonus.findMany({ where: { userId, date: { gte: from } }, select: { date: true, xp: true } }),
  ]);

  // Quick lookups per day
  const bonusByDate = new Map(bonuses.map((b) => [b.date, b.xp]));
  const completionsOn = (date: string) => completions.filter((c) => c.date === date);
  const xpOn = (date: string) => completionsOn(date).reduce((sum, c) => sum + c.xp, 0) + (bonusByDate.get(date) ?? 0);

  // The 14 days, oldest → newest
  const days = Array.from({ length: 14 }, (_, i) => addDays(from, i));
  const lastWeekDays = days.slice(0, 7);
  const thisWeekDays = days.slice(7);

  /* ---------- Chart: last 7 days ---------- */
  const week = thisWeekDays.map((date) => ({
    date,
    xp: xpOn(date),
    quests: completionsOn(date).length,
    perfect: bonusByDate.has(date),
  }));

  /* ---------- History: newest day first, only days with activity ---------- */
  const history = [...days]
    .reverse()
    .map((date) => ({
      date,
      items: completionsOn(date).map((c) => ({
        id: c.id,
        title: c.quest?.title ?? "Deleted quest", // the quest may have been deleted since
        stat: c.stat,
        xp: c.xp,
      })),
      bonusXp: bonusByDate.get(date) ?? 0,
    }))
    .filter((d) => d.items.length > 0);

  /* ---------- Yesterday recap ---------- */
  const yesterdayDate = addDays(today, -1);
  const yesterdayItems = completionsOn(yesterdayDate);
  const xpPerStat: Record<string, number> = {};
  yesterdayItems.forEach((c) => (xpPerStat[c.stat] = (xpPerStat[c.stat] ?? 0) + c.xp));
  const [topStatId, topStatXp] = Object.entries(xpPerStat).sort((a, b) => b[1] - a[1])[0] ?? [];
  const topPoints = Math.floor((topStatXp ?? 0) / XP_PER_STAT_POINT);

  res.json({
    week,
    thisWeekXp: thisWeekDays.reduce((sum, d) => sum + xpOn(d), 0),
    lastWeekXp: lastWeekDays.reduce((sum, d) => sum + xpOn(d), 0),
    history,
    yesterday: {
      date: yesterdayDate,
      quests: yesterdayItems.length,
      xp: xpOn(yesterdayDate),
      topStat: topStatId && topPoints > 0 ? { stat: topStatId, points: topPoints } : null,
    },
  });
});

export default router;
