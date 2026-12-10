// Quest routes — all mounted under /api/quests (see index.ts). All need a logged-in user.
//   GET    /                 my quests (+ which are done today)
//   POST   /                 add a quest
//   PATCH  /:id              edit a quest
//   DELETE /:id              delete a quest
//   POST   /:id/complete     tick  → +XP (+ Perfect Day bonus), maybe level up
//   DELETE /:id/complete     untick → −XP
import { Router } from "express";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "../db";
import { requireAuth } from "../auth";
import { todayFor } from "../today";
import { publicUserSelect } from "./auth";
import { getChallenge } from "../challenges";
import { challengeBonusChange, settleRuns } from "../challengeProgress";

const router = Router();
router.use(requireAuth);

/* =====================================================================
   GAME RULES (keep in sync with frontend/src/lib/game.ts)
   ===================================================================== */

const STATS = ["strength", "intelligence", "discipline", "creativity", "consistency"] as const;
const XP_CHOICES = [10, 20, 30, 50] as const; // Easy, Normal, Hard, Epic
const MAX_QUESTS = 20;
const XP_PER_LEVEL = 100;
const PERFECT_DAY_BONUS = 25;
const PERFECT_DAY_MIN_QUESTS = 3;

// 0–99 XP = Level 1, 100–199 = Level 2, ...
const levelFor = (xp: number) => Math.floor(xp / XP_PER_LEVEL) + 1;

/* =====================================================================
   HELPERS
   ===================================================================== */

const profileSelect = publicUserSelect.profile.select;

// What we read for each quest
const questSelect = { id: true, title: true, stat: true, xp: true, challengeRun: { select: { key: true } } } as const;

// What we send: challenge quests carry their challenge's emoji + title (shown instead of the edit button)
function toQuest({ challengeRun, ...q }: { id: string; title: string; stat: string; xp: number; challengeRun: { key: string } | null }) {
  const c = challengeRun && getChallenge(challengeRun.key);
  return { ...q, challenge: c ? { emoji: c.emoji, title: c.title } : null };
}

const CHALLENGE_LOCKED = "This quest is part of a challenge. Quit the challenge on the Challenges tab to remove it.";

/* =====================================================================
   VALIDATION
   ===================================================================== */

const questSchema = z.object({
  title: z.string().trim().min(1, "Give your quest a title").max(60, "Title must be at most 60 characters"),
  stat: z.enum(STATS, "Pick a stat"),
  xp: z.literal(XP_CHOICES, "Pick a difficulty"),
});

/* =====================================================================
   ROUTES
   ===================================================================== */

/* ---------- GET / ---------- */
router.get("/", async (req, res) => {
  const today = todayFor(req);
  const userId = req.userId!;
  await settleRuns(userId, today); // remove quests of challenges that ended

  const [quests, doneToday, bonus] = await Promise.all([
    prisma.quest.findMany({ where: { userId }, orderBy: { createdAt: "asc" }, select: questSelect }),
    prisma.questCompletion.findMany({ where: { userId, date: today }, select: { questId: true } }),
    prisma.dailyBonus.findUnique({ where: { userId_date: { userId, date: today } } }),
  ]);

  const doneIds = new Set(doneToday.map((c) => c.questId));
  res.json({
    today,
    perfectDay: !!bonus,
    quests: quests.map((q) => ({ ...toQuest(q), completedToday: doneIds.has(q.id) })),
  });
});

/* ---------- POST / ---------- */
router.post("/", async (req, res) => {
  const parsed = questSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }

  const count = await prisma.quest.count({ where: { userId: req.userId! } });
  if (count >= MAX_QUESTS) {
    res.status(400).json({ error: `You can have up to ${MAX_QUESTS} quests. Delete one to add more.` });
    return;
  }

  const quest = await prisma.quest.create({ data: { ...parsed.data, userId: req.userId! }, select: questSelect });
  res.status(201).json({ quest: { ...toQuest(quest), completedToday: false } });
});

/* ---------- PATCH /:id ---------- */
router.patch("/:id", async (req, res) => {
  const parsed = questSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }

  // userId in the filter = you can only edit YOUR quests
  const existing = await prisma.quest.findFirst({ where: { id: req.params.id, userId: req.userId! } });
  if (!existing) {
    res.status(404).json({ error: "Quest not found" });
    return;
  }
  if (existing.challengeRunId) {
    res.status(403).json({ error: CHALLENGE_LOCKED });
    return;
  }

  const quest = await prisma.quest.update({ where: { id: existing.id }, data: parsed.data, select: questSelect });
  const done = await prisma.questCompletion.findUnique({ where: { questId_date: { questId: req.params.id, date: todayFor(req) } } });
  // Note: if it was already done today, the XP already earned doesn't change (the completion keeps its own copy)
  res.json({ quest: { ...toQuest(quest), completedToday: !!done } });
});

/* ---------- DELETE /:id ---------- */
router.delete("/:id", async (req, res) => {
  const locked = await prisma.quest.count({ where: { id: req.params.id, userId: req.userId!, challengeRunId: { not: null } } });
  if (locked) {
    res.status(403).json({ error: CHALLENGE_LOCKED });
    return;
  }
  // Completions are kept (questId becomes null) so XP history stays correct
  const { count } = await prisma.quest.deleteMany({ where: { id: req.params.id, userId: req.userId! } });
  if (count === 0) {
    res.status(404).json({ error: "Quest not found" });
    return;
  }
  res.json({ ok: true });
});

/* ---------- POST /:id/complete (tick) ---------- */
router.post("/:id/complete", async (req, res) => {
  const userId = req.userId!;
  const today = todayFor(req);

  const quest = await prisma.quest.findFirst({ where: { id: req.params.id, userId } });
  if (!quest) {
    res.status(404).json({ error: "Quest not found" });
    return;
  }

  try {
    // A transaction = all steps succeed together, or none of them happen
    const result = await prisma.$transaction(async (tx) => {
      // 1. Record the completion. If it already exists today, the unique rule throws P2002.
      await tx.questCompletion.create({
        data: { userId, questId: quest.id, stat: quest.stat, xp: quest.xp, date: today, challengeRunId: quest.challengeRunId },
      });

      // 2. Perfect Day? All (3+) quests done today → bonus, at most once per day
      let bonusXp = 0;
      const [total, done] = await Promise.all([
        tx.quest.count({ where: { userId } }),
        tx.questCompletion.count({ where: { userId, date: today, questId: { not: null } } }),
      ]);
      if (total >= PERFECT_DAY_MIN_QUESTS && done >= total) {
        // skipDuplicates: if a bonus already exists today, nothing is created (count = 0)
        const created = await tx.dailyBonus.createMany({
          data: [{ userId, date: today, xp: PERFECT_DAY_BONUS }],
          skipDuplicates: true,
        });
        if (created.count === 1) bonusXp = PERFECT_DAY_BONUS;
      }

      // 3. Challenge quest? Every day of the challenge done → completion bonus
      const challengeBonus = quest.challengeRunId ? await challengeBonusChange(tx, quest.challengeRunId) : 0;

      // 4. Add XP and recalculate the level
      const before = await tx.profile.findUniqueOrThrow({ where: { userId }, select: { level: true } });
      const updated = await tx.profile.update({ where: { userId }, data: { xp: { increment: quest.xp + bonusXp + challengeBonus } } });
      const newLevel = levelFor(updated.xp);
      const profile = await tx.profile.update({ where: { userId }, data: { level: newLevel }, select: profileSelect });

      return { profile, xpGained: quest.xp, bonusXp, challengeBonus, leveledUp: newLevel > before.level };
    });

    res.json({ ...result, perfectDay: result.bonusXp > 0 });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      res.status(409).json({ error: "Already completed today" });
      return;
    }
    throw err;
  }
});

/* ---------- DELETE /:id/complete (untick) ---------- */
router.delete("/:id/complete", async (req, res) => {
  const userId = req.userId!;
  const today = todayFor(req);

  const result = await prisma.$transaction(async (tx) => {
    const completion = await tx.questCompletion.findFirst({ where: { questId: req.params.id, userId, date: today } });
    if (!completion) return null;

    await tx.questCompletion.delete({ where: { id: completion.id } });
    let lostXp = completion.xp;

    // Not all quests are done any more → take back today's Perfect Day bonus (if any)
    const bonus = await tx.dailyBonus.findUnique({ where: { userId_date: { userId, date: today } } });
    if (bonus) {
      await tx.dailyBonus.delete({ where: { id: bonus.id } });
      lostXp += bonus.xp;
    }

    // A challenge day isn't complete any more → take back the challenge bonus (if it was given)
    if (completion.challengeRunId) lostXp -= await challengeBonusChange(tx, completion.challengeRunId);

    const current = await tx.profile.findUniqueOrThrow({ where: { userId }, select: { xp: true } });
    const xp = Math.max(0, current.xp - lostXp); // never below 0
    const profile = await tx.profile.update({ where: { userId }, data: { xp, level: levelFor(xp) }, select: profileSelect });
    return { profile, xpLost: lostXp };
  });

  if (!result) {
    res.status(404).json({ error: "Not completed today" });
    return;
  }
  res.json(result);
});

export default router;
