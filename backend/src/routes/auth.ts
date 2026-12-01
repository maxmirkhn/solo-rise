// Auth routes — all mounted under /api/auth (see index.ts):
//   POST /register   create account
//   POST /login      sign in
//   POST /logout     sign out
//   GET  /me         who am I?
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db";
import {
  DUMMY_HASH,
  clearAuthCookie,
  hashPassword,
  requireAuth,
  setAuthCookie,
  signToken,
  verifyPassword,
} from "../auth";

const router = Router();

/* ---------- Validation (Zod) ---------- */

// Rules for the email + password the user sends us
const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email").max(254),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password must be at most 72 characters"), // bcrypt only uses the first 72 bytes
});

// Pick which fields we send back. NEVER send passwordHash to the browser.
// (Exported so routes/profile.ts sends the user in the same shape.)
export const publicUserSelect = {
  id: true,
  email: true,
  createdAt: true,
  profile: {
    select: { displayName: true, username: true, avatar: true, level: true, xp: true, onboarded: true },
  },
} as const;

/* ---------- POST /register ---------- */
router.post("/register", async (req, res) => {
  const parsed = credentialsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }
  const { email, password } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    res.status(409).json({ error: "Email already in use" });
    return;
  }

  // Create the user AND an empty profile in one go
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash: await hashPassword(password),
      profile: { create: {} },
    },
    select: publicUserSelect,
  });

  const token = signToken(user.id);
  setAuthCookie(res, token); // website uses the cookie
  res.status(201).json({ user, token }); // Android app will use the token
});

/* ---------- POST /login ---------- */
router.post("/login", async (req, res) => {
  const parsed = credentialsSchema.safeParse(req.body);
  if (!parsed.success) {
    // Same vague message on purpose — don't reveal what was wrong
    res.status(401).json({ error: "Wrong email or password" });
    return;
  }
  const { email, password } = parsed.data;

  const found = await prisma.user.findUnique({ where: { email } });
  const ok = await verifyPassword(password, found?.passwordHash ?? DUMMY_HASH);
  if (!found || !ok) {
    res.status(401).json({ error: "Wrong email or password" });
    return;
  }

  const user = await prisma.user.findUnique({ where: { id: found.id }, select: publicUserSelect });
  const token = signToken(found.id);
  setAuthCookie(res, token);
  res.json({ user, token });
});

/* ---------- POST /logout ---------- */
router.post("/logout", (_req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

/* ---------- GET /me ---------- */
// requireAuth runs first; it sets req.userId or replies 401
router.get("/me", requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.userId }, select: publicUserSelect });
  if (!user) {
    // Token was valid but the account no longer exists
    clearAuthCookie(res);
    res.status(401).json({ error: "Not logged in" });
    return;
  }
  res.json({ user });
});

export default router;
