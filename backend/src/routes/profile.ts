// Profile routes — all mounted under /api/profile (see index.ts). All need a logged-in user.
//   GET /username-available?u=arin   is this username free?
//   PUT /                            save name + username + avatar (finishes onboarding)
import { Router } from "express";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "../db";
import { requireAuth } from "../auth";
import { publicUserSelect } from "./auth";

const router = Router();
router.use(requireAuth); // every route below needs login

/* ---------- Validation (Zod) ---------- */

// The 8 hero classes. Must match AVATARS in frontend/src/lib/game.ts
const AVATAR_IDS = ["warrior", "mage", "ranger", "monk", "scholar", "artist", "builder", "runner"] as const;

// Username: 3–20 chars, only a-z, 0-9 and _. Stored lowercase so "Arin" and "arin" count as the same.
const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9_]{3,20}$/, "Username: 3–20 characters, only letters, numbers and _");

const profileSchema = z.object({
  displayName: z.string().trim().min(2, "Name must be at least 2 characters").max(30, "Name must be at most 30 characters"),
  username: usernameSchema,
  avatar: z.enum(AVATAR_IDS, "Pick an avatar"),
});

/* ---------- GET /username-available?u=... ---------- */
router.get("/username-available", async (req, res) => {
  const parsed = usernameSchema.safeParse(req.query.u ?? "");
  if (!parsed.success) {
    res.json({ available: false, error: parsed.error.issues[0].message });
    return;
  }

  const owner = await prisma.profile.findUnique({ where: { username: parsed.data }, select: { userId: true } });
  // Free if nobody has it — or if it's already MY username
  res.json({ available: !owner || owner.userId === req.userId });
});

/* ---------- PUT / ---------- */
router.put("/", async (req, res) => {
  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }

  try {
    // upsert = update the profile, or create it if it somehow doesn't exist yet
    await prisma.profile.upsert({
      where: { userId: req.userId! },
      update: { ...parsed.data, onboarded: true },
      create: { ...parsed.data, onboarded: true, userId: req.userId! },
    });
  } catch (err) {
    // P2002 = "unique constraint failed" → someone else grabbed this username
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      res.status(409).json({ error: "That username was just taken. Try another." });
      return;
    }
    throw err; // anything else → error handler in index.ts
  }

  const user = await prisma.user.findUnique({ where: { id: req.userId }, select: publicUserSelect });
  res.json({ user });
});

export default router;
