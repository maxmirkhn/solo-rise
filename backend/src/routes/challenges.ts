// Challenge routes — mounted under /api/challenges. All need a logged-in user.
//   GET  /         all templates + my current challenge (with day-by-day progress) + past challenges
//   POST /start    { key } → start a challenge: its quests are added to my quest list
//   POST /quit     stop my current challenge: its quests are removed (XP already earned is kept)
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db";
import { requireAuth } from "../auth";
import { addDays, todayFor } from "../today";
import { CHALLENGE_BONUS, CHALLENGES, getChallenge } from "../challenges";
import { doneDates, settleRuns } from "../challengeProgress";

const router = Router();
router.use(requireAuth);

const MAX_QUESTS = 20; // same limit as routes/quests.ts

// The challenge shown as "current": active, or completed today (so the user sees the celebration)
const currentWhere = (userId: string, today: string) => ({
  userId,
  status: { in: ["active", "completed"] },
  endDate: { gte: today },
});

/* ---------- GET / ---------- */
router.get("/", async (req, res) => {
  const userId = req.userId!;
  const today = todayFor(req);
  await settleRuns(userId, today);

  const [current, past] = await Promise.all([
    prisma.challengeRun.findFirst({
      where: currentWhere(userId, today),
      orderBy: { createdAt: "desc" },
      include: { quests: { orderBy: { createdAt: "asc" }, select: { id: true, title: true, stat: true, xp: true } } },
    }),
    prisma.challengeRun.findMany({
      where: { userId, NOT: currentWhere(userId, today) },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  // Current challenge: one entry per day
  let currentData = null;
  const template = current && getChallenge(current.key);
  if (current && template) {
    const done = await doneDates(prisma, current.id, current.key);
    const ticked = await prisma.questCompletion.findMany({
      where: { userId, date: today, questId: { in: current.quests.map((q) => q.id) } },
      select: { questId: true },
    });
    const tickedIds = new Set(ticked.map((t) => t.questId));

    const days = template.days.map((d, i) => {
      const date = addDays(current.startDate, i);
      const status = done.has(date) ? "done" : date < today ? "missed" : date === today ? "today" : "upcoming";
      // Future lessons stay hidden, so there's something new to unlock every day
      return { day: i + 1, date, status, title: d.title, tip: date <= today ? d.tip : null };
    });

    currentData = {
      id: current.id,
      key: current.key,
      title: template.title,
      emoji: template.emoji,
      color: template.color,
      status: current.status,
      bonusXp: current.bonusXp,
      dayNumber: days.findIndex((d) => d.date === today) + 1,
      totalDays: days.length,
      daysDone: done.size,
      days,
      quests: current.quests.map((q) => ({ ...q, completedToday: tickedIds.has(q.id) })),
    };
  }

  // Past challenges: how many days were done
  const history = await Promise.all(
    past
      .filter((r) => getChallenge(r.key))
      .map(async (r) => {
        const t = getChallenge(r.key)!;
        const done = await doneDates(prisma, r.id, r.key);
        return { id: r.id, key: r.key, title: t.title, emoji: t.emoji, status: r.status, startDate: r.startDate, daysDone: done.size, totalDays: t.days.length };
      }),
  );

  res.json({
    bonusXp: CHALLENGE_BONUS,
    templates: CHALLENGES.map((t) => ({
      key: t.key,
      title: t.title,
      emoji: t.emoji,
      color: t.color,
      tagline: t.tagline,
      why: t.why,
      totalDays: t.days.length,
      quests: t.quests,
      dayTitles: t.days.map((d) => d.title),
    })),
    current: currentData,
    history,
  });
});

/* ---------- POST /start ---------- */
const startSchema = z.object({ key: z.string().max(64) });

router.post("/start", async (req, res) => {
  const userId = req.userId!;
  const today = todayFor(req);
  const parsed = startSchema.safeParse(req.body);
  const template = parsed.success ? getChallenge(parsed.data.key) : undefined;
  if (!template) {
    res.status(400).json({ error: "Challenge not found" });
    return;
  }

  await settleRuns(userId, today);
  const active = await prisma.challengeRun.findFirst({ where: { userId, status: "active", endDate: { gte: today } } });
  if (active) {
    res.status(400).json({ error: "Finish or quit your current challenge first." });
    return;
  }

  // A challenge finished today still has its quests on the board: clear them to make room
  const finished = await prisma.challengeRun.findMany({ where: { userId, status: "completed" }, select: { id: true } });
  const finishedIds = finished.map((r) => r.id);

  const count = await prisma.quest.count({ where: { userId, OR: [{ challengeRunId: null }, { challengeRunId: { notIn: finishedIds } }] } });
  if (count + template.quests.length > MAX_QUESTS) {
    res.status(400).json({
      error: `This challenge adds ${template.quests.length} quests, and you can have up to ${MAX_QUESTS}. Delete a few quests first.`,
    });
    return;
  }

  await prisma.$transaction(async (tx) => {
    if (finishedIds.length) await tx.quest.deleteMany({ where: { challengeRunId: { in: finishedIds } } });
    const run = await tx.challengeRun.create({
      data: { userId, key: template.key, startDate: today, endDate: addDays(today, template.days.length - 1) },
    });
    await tx.quest.createMany({
      data: template.quests.map((q) => ({ ...q, userId, challengeRunId: run.id })),
    });
  });

  res.status(201).json({ ok: true });
});

/* ---------- POST /quit ---------- */
router.post("/quit", async (req, res) => {
  const userId = req.userId!;
  const run = await prisma.challengeRun.findFirst({ where: { userId, status: "active" } });
  if (!run) {
    res.status(404).json({ error: "No active challenge" });
    return;
  }
  await prisma.$transaction([
    prisma.quest.deleteMany({ where: { challengeRunId: run.id } }),
    prisma.challengeRun.update({ where: { id: run.id }, data: { status: "quit" } }),
  ]);
  res.json({ ok: true });
});

export default router;
