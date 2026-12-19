// Server entry point: sets up Express and starts listening.
import "dotenv/config"; // loads backend/.env into process.env — must be first
import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import plannerRoutes from "./routes/planner";
import authRoutes from "./routes/auth";
import profileRoutes from "./routes/profile";
import questRoutes from "./routes/quests";
import statsRoutes from "./routes/stats";
import achievementRoutes from "./routes/achievements";
import progressRoutes from "./routes/progress";
import challengeRoutes from "./routes/challenges";
import { removeOldGuests } from "./guest";

const app = express();
const PORT = Number(process.env.PORT) || 4000;
// Websites allowed to call this API. CLIENT_URL can hold several, separated by commas.
const CLIENT_URLS = (process.env.CLIENT_URL || "http://localhost:5173").split(",").map((u) => u.trim());
// The Android app (Capacitor) runs from these origins
const APP_ORIGINS = ["https://localhost", "capacitor://localhost"];

// How many proxies sit in front of us, so req.ip is the real visitor IP (used by rate limiting).
// Locally / Render only: 1.  Vercel → Render: 2 (set TRUST_PROXY=2 on Render, see docs/DEPLOY.md).
app.set("trust proxy", Number(process.env.TRUST_PROXY) || 1);

/* ---------- Middleware (runs on every request, in order) ---------- */

// Allow the website + Android app to call us and send cookies.
// (Locally Vite proxies /api so this isn't needed, but production + Android need it.)
app.use(cors({ origin: [...CLIENT_URLS, ...APP_ORIGINS], credentials: true }));
app.use(express.json({ limit: "10kb" })); // read JSON bodies (small limit = harder to abuse)
app.use(cookieParser()); // read cookies into req.cookies

// Slow down password guessing: max 20 login/register tries per 15 minutes per IP
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many attempts. Try again in a few minutes." },
});

// "Try it now" creates a guest account, so limit it per IP too. Its own counter:
// a classroom on one Wi-Fi can still try it without blocking each other's logins.
const guestLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many tries. Please wait a few minutes." },
});

/* ---------- Routes ---------- */

// Quick check that the server is alive: open http://localhost:4000/api/health
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, app: "Solo Rise API" });
});

app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);
app.use("/api/auth/forgot-password", authLimiter);
app.use("/api/auth/reset-password", authLimiter);
app.use("/api/auth/account", authLimiter); // password check → also limit guessing
app.use("/api/auth/claim", authLimiter);
app.use("/api/auth/guest", guestLimiter);
app.use("/api/auth", authRoutes);
app.use("/api/planner", plannerRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/quests", questRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/achievements", achievementRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/challenges", challengeRoutes);

// Any other /api URL → 404 as JSON
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Not found" });
});

/* ---------- Error handler ---------- */
// Express 5 sends errors thrown in async routes here automatically.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err); // full details in the terminal only
  res.status(500).json({ error: "Something went wrong. Please try again." });
});

app.listen(PORT, () => {
  console.log(`✅ Solo Rise API running on http://localhost:${PORT}`);
});

// Remove unsaved guest accounts whose 30-day login has expired: now, then every 6 hours
const cleanGuests = () => removeOldGuests().catch((e) => console.error("Guest cleanup failed:", e));
void cleanGuests();
setInterval(cleanGuests, 6 * 60 * 60 * 1000).unref();
