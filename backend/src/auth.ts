// Auth helpers: password hashing, login tokens (JWT), cookies, and the
// `requireAuth` middleware that protects routes.
import type { NextFunction, Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Let TypeScript know that requests can carry the logged-in user's id
declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET || JWT_SECRET.length < 32) {
  // Stop right away: running without a strong secret would make tokens forgeable
  throw new Error("JWT_SECRET is missing or too short. Set it in backend/.env (see .env.example).");
}

const isProd = process.env.NODE_ENV === "production";
export const COOKIE_NAME = "sr_token";
const DAY_SECONDS = 24 * 60 * 60;

/* ---------- Passwords ---------- */

// Turn a password into a one-way hash (12 rounds = slow on purpose, hard to brute-force)
export function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

// A real hash of a random throwaway password, made once at startup.
// Login checks against it when the email doesn't exist, so a wrong email takes as long
// as a wrong password (otherwise attackers could time responses to find registered emails).
export const DUMMY_HASH = bcrypt.hashSync(Math.random().toString(36), 12);

// Check a typed password against the stored hash
export function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

/* ---------- Tokens ---------- */

// A JWT is a signed note saying "this is user X". Valid for 7 days (guests: GUEST_DAYS, see guest.ts).
export function signToken(userId: string, days = 7) {
  return jwt.sign({ sub: userId }, JWT_SECRET!, { expiresIn: days * DAY_SECONDS });
}

/* ---------- Cookies (website) ---------- */

// httpOnly = JavaScript in the browser can't read it (protects against XSS stealing it)
export function setAuthCookie(res: Response, token: string, days = 7) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProd, // HTTPS only in production
    // "lax" = the browser only sends the cookie for requests from OUR site, not from other websites
    // (protects against cross-site attacks). Works everywhere because the website always calls /api on
    // its own domain: Vite proxy locally, Vercel rewrite online (frontend/vercel.json).
    sameSite: "lax",
    maxAge: days * DAY_SECONDS * 1000,
    path: "/",
  });
}

export function clearAuthCookie(res: Response) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
  });
}

/* ---------- Middleware ---------- */

// Put this before any route that needs a logged-in user.
// Accepts the token from the cookie (website) OR an "Authorization: Bearer <token>" header (Android app).
export function sessionUserId(req: Request): string | null {
  const header = req.headers.authorization;
  const bearer = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
  const token = req.cookies?.[COOKIE_NAME] ?? bearer;
  if (!token) return null;
  try {
    const payload = jwt.verify(token, JWT_SECRET!);
    return typeof payload === "object" && typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const id = sessionUserId(req);
  if (!id) {
    res.status(401).json({ error: "Not logged in" });
    return;
  }
  req.userId = id;
  next();
}
