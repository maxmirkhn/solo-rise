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

export type Quest = {
  id: string;
  title: string;
  stat: string; // strength | intelligence | discipline | creativity | consistency
  xp: number; // 10 | 20 | 30 | 50
  completedToday: boolean;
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

/* ---------- The fetch helper ---------- */

// The user's timezone, e.g. "Asia/Kolkata". The server uses it to know when "today" starts,
// so quests reset at YOUR midnight.
const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

type Options = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
};

export async function api<T = unknown>(path: string, { method = "GET", body }: Options = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method,
      credentials: "include", // send/receive the login cookie
      headers: {
        "X-Timezone": timezone,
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
