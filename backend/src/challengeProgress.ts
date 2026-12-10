// Challenge progress helpers, shared by routes/challenges.ts and routes/quests.ts.
//
// Rules:
//   - A day is "done" when every quest of the challenge was ticked that day.
//   - All days done → status "completed" + CHALLENGE_BONUS XP (given the moment the last tick happens).
//   - After the last day, the challenge's quests are removed from the quest list
//     (status "ended" if some days were missed). XP and history are kept.
import type { Prisma } from "@prisma/client";
import { prisma } from "./db";
import { CHALLENGE_BONUS, getChallenge } from "./challenges";

type Db = Prisma.TransactionClient | typeof prisma;

// Dates ("YYYY-MM-DD") on which every quest of this run was ticked
export async function doneDates(db: Db, runId: string, key: string) {
  const needed = getChallenge(key)?.quests.length ?? Infinity;
  const perDay = await db.questCompletion.groupBy({
    by: ["date"],
    where: { challengeRunId: runId },
    _count: { _all: true },
  });
  return new Set(perDay.filter((d) => d._count._all >= needed).map((d) => d.date));
}

// Close challenges whose last day is over and remove their quests.
// Called before reading quests or challenges, so nothing needs a timer.
export async function settleRuns(userId: string, today: string) {
  const runs = await prisma.challengeRun.findMany({
    where: { userId, endDate: { lt: today }, OR: [{ status: "active" }, { quests: { some: {} } }] },
    select: { id: true, status: true },
  });
  for (const run of runs) {
    await prisma.$transaction([
      prisma.quest.deleteMany({ where: { challengeRunId: run.id } }),
      ...(run.status === "active" ? [prisma.challengeRun.update({ where: { id: run.id }, data: { status: "ended" } })] : []),
    ]);
  }
}

// After a challenge quest is ticked or unticked: give or take back the completion bonus.
// Returns the XP change (+CHALLENGE_BONUS, -CHALLENGE_BONUS or 0).
export async function challengeBonusChange(tx: Prisma.TransactionClient, runId: string) {
  const run = await tx.challengeRun.findUnique({ where: { id: runId } });
  const template = run && getChallenge(run.key);
  if (!run || !template || (run.status !== "active" && run.status !== "completed")) return 0;

  const allDone = (await doneDates(tx, run.id, run.key)).size >= template.days.length;

  if (allDone && run.status === "active") {
    await tx.challengeRun.update({ where: { id: run.id }, data: { status: "completed", bonusXp: CHALLENGE_BONUS } });
    return CHALLENGE_BONUS;
  }
  if (!allDone && run.status === "completed") {
    await tx.challengeRun.update({ where: { id: run.id }, data: { status: "active", bonusXp: 0 } });
    return -run.bonusXp;
  }
  return 0;
}
