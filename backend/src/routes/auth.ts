// Auth routes — all mounted under /api/auth (see index.ts):
//   POST /register   create account
//   POST /guest      "Try it now": a guest account without email (see guest.ts)
//   POST /claim      guest → normal account ("Save my progress"), keeps all data
//   POST /login      sign in
//   POST /logout     sign out
//   GET  /me         who am I?
//   POST /forgot-password, POST /reset-password   forgot password flow
//   DELETE /account  delete my account and all data
import crypto from "node:crypto";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db";
import {
  DUMMY_HASH,
  clearAuthCookie,
  hashPassword,
  requireAuth,
  sessionUserId,
  setAuthCookie,
  signToken,
  verifyPassword,
} from "../auth";
import { sendEmail } from "../email";
import { GUEST_DAYS, guestEmail, isGuestEmail } from "../guest";

const router = Router();

/* ---------- Validation (Zod) ---------- */

// Rules for the email + password the user sends us
const credentialsSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email")
    .max(254)
    .refine((email) => !isGuestEmail(email), "Enter a valid email"), // guest placeholders can't sign in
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

/* ---------- POST /guest ---------- */
// Start without an account. DUMMY_HASH is the hash of a random password nobody knows,
// so the guest can only get in with this login (cookie / app token).
router.post("/guest", async (_req, res) => {
  const user = await prisma.user.create({
    data: { email: guestEmail(), passwordHash: DUMMY_HASH, profile: { create: {} } },
    select: publicUserSelect,
  });
  const token = signToken(user.id, GUEST_DAYS);
  setAuthCookie(res, token, GUEST_DAYS);
  res.status(201).json({ user, token });
});

/* ---------- POST /claim ---------- */
// "Save my progress": give a guest account a real email + password. Same user id → nothing is lost.
router.post("/claim", requireAuth, async (req, res) => {
  const parsed = credentialsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }
  const me = await prisma.user.findUnique({ where: { id: req.userId } });
  if (!me) {
    clearAuthCookie(res);
    res.status(401).json({ error: "Not logged in" });
    return;
  }
  if (!isGuestEmail(me.email)) {
    res.status(400).json({ error: "This account is already saved." });
    return;
  }
  const { email, password } = parsed.data;
  if (await prisma.user.findUnique({ where: { email } })) {
    res.status(409).json({ error: "Email already in use" });
    return;
  }
  let user;
  try {
    user = await prisma.user.update({
      where: { id: me.id },
      data: { email, passwordHash: await hashPassword(password) },
      select: publicUserSelect,
    });
  } catch (e) {
    // Someone signed up with the same email in the meantime (unique email)
    if ((e as { code?: string }).code === "P2002") {
      res.status(409).json({ error: "Email already in use" });
      return;
    }
    throw e;
  }
  // A normal login from now on (7 days instead of the guest's 30)
  const token = signToken(user.id);
  setAuthCookie(res, token);
  res.json({ user, token });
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

// The public homepage also checks session state. A visitor without a session is expected.
router.get("/session", async (req, res) => {
  res.set("Cache-Control", "private, no-store");
  const id = sessionUserId(req);
  const user = id ? await prisma.user.findUnique({ where: { id }, select: publicUserSelect }) : null;
  res.json({ user });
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

/* =====================================================================
   FORGOT PASSWORD
   1. POST /forgot-password { email } → emails a one-time link (valid 30 min)
   2. POST /reset-password  { token, password } → sets the new password
   ===================================================================== */

const RESET_VALID_MS = 30 * 60 * 1000; // 30 minutes
const hashToken = (token: string) => crypto.createHash("sha256").update(token).digest("hex");
// Where the reset link points to: the website (first CLIENT_URL, or APP_URL if set)
const APP_URL = (process.env.APP_URL || (process.env.CLIENT_URL || "http://localhost:5173").split(",")[0]).trim();

router.post("/forgot-password", async (req, res) => {
  // Always the same answer — never reveal whether an email has an account
  const answer = { ok: true, message: "If an account exists for that email, we sent a reset link." };

  const parsed = credentialsSchema.shape.email.safeParse(req.body?.email);
  if (!parsed.success) {
    res.status(400).json({ error: "Enter a valid email" });
    return;
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data } });
  if (!user) {
    res.json(answer);
    return;
  }

  // Don't send more than one email per minute for the same account
  const recent = await prisma.passwordReset.findFirst({
    where: { userId: user.id, createdAt: { gt: new Date(Date.now() - 60_000) } },
  });
  if (recent) {
    res.json(answer);
    return;
  }

  // Random token for the link; only its hash goes in the database. Old unused links are removed.
  const token = crypto.randomBytes(32).toString("hex");
  await prisma.passwordReset.deleteMany({ where: { userId: user.id, usedAt: null } });
  await prisma.passwordReset.create({
    data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + RESET_VALID_MS) },
  });

  const link = `${APP_URL}/reset-password?token=${token}`;
  await sendEmail({
    to: user.email,
    subject: "Reset your Solo Rise password",
    text: `Someone (hopefully you) asked to reset your Solo Rise password.\n\nOpen this link to choose a new one (valid for 30 minutes):\n${link}\n\nIf it wasn't you, ignore this email — your password stays the same.`,
    html: `<div style="font-family:Inter,Arial,sans-serif;max-width:480px;margin:auto;padding:24px;background:#05060f;color:#e6e9f5;border-radius:16px">
      <h2 style="margin:0 0 12px">Reset your password</h2>
      <p style="color:#8a93b2">Someone (hopefully you) asked to reset your Solo Rise password. This link works for 30 minutes.</p>
      <p style="margin:24px 0"><a href="${link}" style="background:linear-gradient(90deg,#4f7cff,#8b5cf6);color:#fff;padding:12px 20px;border-radius:12px;text-decoration:none;font-weight:600">Choose a new password</a></p>
      <p style="color:#8a93b2;font-size:13px">If it wasn't you, ignore this email — your password stays the same.</p>
    </div>`,
  });

  res.json(answer);
});

const resetSchema = z.object({
  token: z.string().regex(/^[a-f0-9]{64}$/, "This reset link is invalid."),
  password: credentialsSchema.shape.password,
});

router.post("/reset-password", async (req, res) => {
  const parsed = resetSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }

  const reset = await prisma.passwordReset.findUnique({ where: { tokenHash: hashToken(parsed.data.token) } });
  if (!reset || reset.usedAt || reset.expiresAt < new Date()) {
    res.status(400).json({ error: "This reset link is invalid or has expired. Ask for a new one." });
    return;
  }

  // Set the new password and use up the link — both together
  await prisma.$transaction([
    prisma.user.update({ where: { id: reset.userId }, data: { passwordHash: await hashPassword(parsed.data.password) } }),
    prisma.passwordReset.update({ where: { id: reset.id }, data: { usedAt: new Date() } }),
  ]);

  res.json({ ok: true });
});

/* =====================================================================
   DELETE ACCOUNT (required by Google Play for apps with accounts)
   DELETE /account { password } → deletes the user and ALL their data
   ===================================================================== */
router.delete("/account", requireAuth, async (req, res) => {
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  const user = await prisma.user.findUnique({ where: { id: req.userId } });
  // A guest has no password: being logged in as the guest is enough
  if (!user || (!isGuestEmail(user.email) && !(await verifyPassword(password, user.passwordHash)))) {
    res.status(401).json({ error: "Wrong password" });
    return;
  }

  // onDelete: Cascade in schema.prisma removes the profile, quests, history, bonuses and reset links too
  await prisma.user.delete({ where: { id: user.id } });
  clearAuthCookie(res);
  res.json({ ok: true });
});

export default router;
