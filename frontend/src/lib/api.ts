// Small helper for talking to our backend.
// Usage:  const data = await api<{ user: User }>("/auth/me");
//         await api("/auth/login", { method: "POST", body: { email, password } });
// If the server replies with an error, this throws an Error with a friendly message.

/* ---------- Shared types (match what the backend sends) ---------- */

export type Profile = {
  displayName: string | null;
  username: string | null;
  avatar: string | null;
  level: number;
  xp: number;
  onboarded: boolean;
};

export type User = {
  id: string;
  email: string;
  createdAt: string;
  profile: Profile | null;
};

// Guest mode ("Try it now"): the server gives guests a placeholder email (backend/src/guest.ts)
export const isGuest = (user: User | null | undefined) => !!user?.email.endsWith("@guest.invalid");
// The name to show: chosen name → "Guest" → the part of the email before @
export const nameOf = (user: User | null | undefined) =>
  user?.profile?.displayName || (isGuest(user) ? "Guest" : user?.email.split("@")[0]) || "Account";

export type Quest = {
  id: string;
  title: string;
  stat: string; // strength | intelligence | discipline | creativity | consistency
  xp: number; // 10 | 20 | 30 | 50
  completedToday: boolean;
  challenge?: { emoji: string; title: string } | null; // set = added by a challenge (can't be edited)
};

export type ChallengeTemplate = {
  key: string;
  title: string;
  emoji: string;
  color: string;
  tagline: string;
  why: string;
  totalDays: number;
  quests: { title: string; stat: string; xp: number }[];
  dayTitles: string[];
};

export type ChallengeDay = {
  day: number;
  date: string;
  status: "done" | "missed" | "today" | "upcoming";
  title: string;
  tip: string | null; // null = not unlocked yet
};

export type ChallengesData = {
  bonusXp: number; // XP for finishing every day
  templates: ChallengeTemplate[];
  current: {
    id: string;
    key: string;
    title: string;
    emoji: string;
    color: string;
    status: "active" | "completed";
    bonusXp: number;
    dayNumber: number;
    totalDays: number;
    daysDone: number;
    days: ChallengeDay[];
    quests: Omit<Quest, "challenge">[];
  } | null;
  history: { id: string; key: string; title: string; emoji: string; status: string; startDate: string; daysDone: number; totalDays: number }[];
};

export type StatsData = {
  stats: Record<string, number>; // stat id → points, e.g. { strength: 12, ... }
  streak: {
    current: number; // active days in a row
    longest: number; // best ever
    doneToday: boolean; // at least 1 quest done today?
    restUsedThisWeek: boolean; // the weekly rest day was used to save the streak
  };
};

export type Achievement = {
  id: string;
  title: string;
  description: string;
  emoji: string;
  category: string; // Quests | Streaks | Levels | Perfect Days | Stats
  progress: number; // e.g. 3
  target: number; // e.g. 7
  unlocked: boolean;
};

export type ProgressData = {
  week: { date: string; xp: number; quests: number; perfect: boolean }[]; // last 7 days, oldest first
  thisWeekXp: number;
  lastWeekXp: number;
  history: { date: string; items: { id: string; title: string; stat: string; xp: number }[]; bonusXp: number }[];
  yesterday: { date: string; quests: number; xp: number; topStat: { stat: string; points: number } | null };
};

/* ---------- The fetch helper ---------- */

// The user's timezone, e.g. "Asia/Kolkata". The server uses it to know when "today" starts,
// so quests reset at YOUR midnight.
const timezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

// Where the API lives.
//   Website: "" → calls go to /api on the same site (Vite proxy locally, Vercel rewrite online)
//   Android app: the full online address, e.g. https://solo-rise.vercel.app (set in frontend/.env.app)
const API_BASE = import.meta.env.VITE_API_URL ?? "";

/* ---------- Login token (Android app only) ----------
   The website logs in with an httpOnly cookie. The Android app can't rely on cookies,
   so it keeps the token from login/signup and sends "Authorization: Bearer <token>".
   AuthContext saves/loads it with Capacitor Preferences (phone storage). */
let authToken: string | null = null;
export function setAuthToken(token: string | null) {
  authToken = token;
}

type Options = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
};

export async function api<T = unknown>(path: string, { method = "GET", body }: Options = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/api${path}`, {
      method,
      credentials: "include", // send/receive the login cookie (website)
      headers: {
        "X-Timezone": timezone(),
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}), // Android app
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    // Network failure (offline, etc.)
    throw new Error("Can't reach the server. Check your connection.");
  }

  // Read the JSON reply (or {} if there isn't any)
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (data.error) throw new Error(data.error);
    // No JSON error usually means the backend isn't running (Vite proxy failed)
    throw new Error(res.status >= 500 ? "Can't reach the server. Is the backend running?" : "Something went wrong.");
  }
  return data as T;
}
