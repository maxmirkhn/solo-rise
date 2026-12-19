import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../auth";
import { prisma } from "../db";
import { todayFor } from "../today";
import { action, apply, Conflict, createPlan, Plan, settle, snapshot } from "../planner";

const router = Router();
router.use(requireAuth);
const mutation = z.object({ version: z.number().int(), action });
router.route("/").get(handle).post(handle);
async function handle(req: import("express").Request, res: import("express").Response) {
  const id = req.userId!;
  const anchor = z.iso.date().optional().safeParse(req.query.date);
  const input = req.method === "POST" ? mutation.safeParse(req.body) : null;
  if (!anchor.success || (input && !input.success)) {
    res
      .status(400)
      .json({ error: "Check the task name, schedule or timer duration. Points are assigned automatically." });
    return;
  }
  try {
    const result = await prisma.$transaction(async (tx) => {
      // Lock before reading, including first use when a Planner row doesn't yet exist.
      const users = await tx.$queryRaw<{ id: string }[]>`SELECT id FROM "User" WHERE id=${id} FOR UPDATE`;
      if (!users.length) throw new Conflict("Sign in again.");
      const [row] = await tx.$queryRaw<{ state: Plan }[]>`SELECT state FROM "Planner" WHERE "userId"=${id}`;
      const now = Date.now(),
        dayAt = (ms: number) => todayFor(req, new Date(ms)),
        today = dayAt(now);
      const plan = row?.state ?? createPlan(today);
      const upgrading = !plan.scoringFrom || !plan.weightFrom;
      if (!plan.scoringFrom) {
        plan.scoringFrom = today;
        plan.upgraded = true;
      }
      // Points by order start today for existing plans. Earlier days keep their scores.
      if (!plan.weightFrom) {
        plan.weightFrom = today;
        plan.reweighted = plan.rules.length > 0 || Object.keys(plan.days).length > 0;
      }
      const expired = settle(plan, now, dayAt);
      let celebrate = false;
      if (input) {
        if (input.data.version !== plan.version)
          throw new Conflict("Your plan changed in another tab. Please try again.");
        celebrate = apply(plan, input.data.action, today, now, dayAt);
      }
      if (input || expired || upgrading || !row) {
        plan.version++;
        await tx.$executeRaw`INSERT INTO "Planner" ("userId",state) VALUES (${id},${JSON.stringify(plan)}::jsonb) ON CONFLICT ("userId") DO UPDATE SET state=EXCLUDED.state`;
      }
      return { plan, today, now, celebrate };
    });
    res.json({
      ...snapshot(result.plan, result.today, anchor.data ?? result.today, result.now),
      celebrate: result.celebrate,
    });
  } catch (e) {
    if (e instanceof Conflict) {
      res.status(409).json({ error: e.message });
      return;
    }
    throw e;
  }
}
export default router;
