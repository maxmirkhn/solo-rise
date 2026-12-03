// Game rules and content that the UI shares: avatars, ranks, XP math,
// random usernames (Idea #2) and daily greetings (Idea #3).

/* =====================================================================
   AVATARS — the 8 hero classes.
   Ids must match AVATAR_IDS in backend/src/routes/profile.ts
   ===================================================================== */

export const AVATARS = [
  { id: "warrior", name: "Warrior", emoji: "⚔️", gradient: "from-rose-500 to-orange-500" },
  { id: "mage", name: "Mage", emoji: "🔮", gradient: "from-violet-500 to-indigo-500" },
  { id: "ranger", name: "Ranger", emoji: "🏹", gradient: "from-emerald-500 to-teal-500" },
  { id: "monk", name: "Monk", emoji: "🧘", gradient: "from-amber-400 to-orange-500" },
  { id: "scholar", name: "Scholar", emoji: "📚", gradient: "from-sky-500 to-blue-600" },
  { id: "artist", name: "Artist", emoji: "🎨", gradient: "from-pink-500 to-fuchsia-500" },
  { id: "builder", name: "Builder", emoji: "🛠️", gradient: "from-slate-400 to-slate-600" },
  { id: "runner", name: "Runner", emoji: "⚡", gradient: "from-yellow-400 to-lime-500" },
] as const;

export type AvatarId = (typeof AVATARS)[number]["id"];

// Find an avatar by id (falls back to the first one if missing)
export function getAvatar(id: string | null | undefined) {
  return AVATARS.find((a) => a.id === id) ?? AVATARS[0];
}

/* =====================================================================
   RANKS — title + frame color by level (Idea #1: rank frames)
   ===================================================================== */

const RANKS = [
  { minLevel: 50, title: "Legend", color: "#fbbf24" }, // gold
  { minLevel: 35, title: "Master", color: "#f472b6" }, // pink
  { minLevel: 20, title: "Champion", color: "#a78bfa" }, // violet
  { minLevel: 10, title: "Elite", color: "#38bdf8" }, // sky blue
  { minLevel: 5, title: "Rising Warrior", color: "#4f7cff" }, // our primary blue
  { minLevel: 1, title: "Novice", color: "#94a3b8" }, // steel grey
];

// Highest rank whose minLevel we've reached. Also returns the next rank (for "Elite at Lv 10").
export function getRank(level: number) {
  const index = RANKS.findIndex((r) => level >= r.minLevel);
  const rank = RANKS[index === -1 ? RANKS.length - 1 : index];
  const next = index > 0 ? RANKS[index - 1] : null; // null = already Legend
  return { ...rank, next };
}

/* =====================================================================
   XP — every 100 XP = 1 level
   ===================================================================== */

export const XP_PER_LEVEL = 100;

// How far into the current level we are, e.g. 250 total XP → 50 / 100
export function xpIntoLevel(totalXp: number) {
  return totalXp % XP_PER_LEVEL;
}

/* =====================================================================
   STATS — every quest trains one. Ids must match STATS in backend/src/routes/quests.ts
   ===================================================================== */

export const STATS = [
  { id: "strength", name: "Strength", emoji: "💪", color: "#f87171" }, // red
  { id: "intelligence", name: "Intelligence", emoji: "🧠", color: "#38bdf8" }, // sky
  { id: "discipline", name: "Discipline", emoji: "🎯", color: "#a78bfa" }, // violet
  { id: "creativity", name: "Creativity", emoji: "🎨", color: "#f472b6" }, // pink
  { id: "consistency", name: "Consistency", emoji: "🔁", color: "#34d399" }, // green
] as const;

export function getStat(id: string) {
  return STATS.find((s) => s.id === id) ?? STATS[0];
}

// Hero title (P7 idea): your strongest stat gives you a title, e.g. "Arin · The Scholar".
// null when you have no stat points yet.
const HERO_TITLES: Record<string, string> = {
  strength: "The Titan",
  intelligence: "The Scholar",
  discipline: "The Stoic",
  creativity: "The Artisan",
  consistency: "The Steadfast",
};

export function heroTitle(stats: Record<string, number>) {
  // Highest stat wins. On a tie, the first one in STATS order wins.
  let best: string | null = null;
  for (const s of STATS) if ((stats[s.id] ?? 0) > (best ? stats[best] : 0)) best = s.id;
  return best ? HERO_TITLES[best] : null;
}

// Stat points: every 10 XP from a quest = 1 point in its stat (matches backend/src/routes/stats.ts)
export const XP_PER_STAT_POINT = 10;

/* =====================================================================
   STREAK FLAME (P5 idea #2) — the flame changes color at milestones
   ===================================================================== */

const FLAMES = [
  { min: 100, color: "#fbbf24", name: "Golden flame" }, // gold
  { min: 30, color: "#c084fc", name: "Arcane flame" }, // purple
  { min: 7, color: "#38bdf8", name: "Blue flame" }, // blue
  { min: 1, color: "#fb923c", name: "Flame" }, // orange
  { min: 0, color: "#64748b", name: "No streak" }, // grey (unlit)
];

export function flameFor(streak: number) {
  const index = FLAMES.findIndex((f) => streak >= f.min);
  const flame = FLAMES[index];
  const next = index > 0 ? FLAMES[index - 1] : null; // the next milestone (null = already gold)
  return { ...flame, next };
}

/* =====================================================================
   DIFFICULTY → XP. Must match XP_CHOICES in backend/src/routes/quests.ts
   ===================================================================== */

export const DIFFICULTIES = [
  { xp: 10, label: "Easy" },
  { xp: 20, label: "Normal" },
  { xp: 30, label: "Hard" },
  { xp: 50, label: "Epic" },
] as const;

// Perfect Day (P4 idea): finish ALL quests (at least 3) → bonus XP once per day
export const PERFECT_DAY_BONUS = 25;
export const PERFECT_DAY_MIN_QUESTS = 3;

// Starter quests (P4 idea): one-tap suggestions when the quest board is empty
export const STARTER_QUESTS = [
  { title: "20 push-ups", stat: "strength", xp: 20 },
  { title: "Read 10 pages", stat: "intelligence", xp: 20 },
  { title: "No phone for the first hour", stat: "discipline", xp: 30 },
  { title: "Sketch for 10 minutes", stat: "creativity", xp: 10 },
  { title: "Drink 8 glasses of water", stat: "consistency", xp: 10 },
] as const;

/* =====================================================================
   RANDOM USERNAME (Idea #2: 🎲 roll button)
   ===================================================================== */

const ADJECTIVES = ["shadow", "iron", "swift", "silent", "storm", "blaze", "frost", "lunar", "solar", "steel", "nova", "rising"];
const NOUNS = ["riser", "monk", "blade", "wolf", "hawk", "sage", "knight", "ranger", "phoenix", "titan", "fox", "spark"];

const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];

// e.g. "shadow_riser42" — always fits the 3–20 character rule
export function randomUsername() {
  return `${pick(ADJECTIVES)}_${pick(NOUNS)}${Math.floor(Math.random() * 99) + 1}`;
}

/* =====================================================================
   GREETING + DAILY LINE (Idea #3)
   ===================================================================== */

// Greeting based on the user's local time
export function greetingFor(date = new Date()) {
  const h = date.getHours();
  if (h >= 5 && h < 12) return { text: "Good morning", emoji: "☀️" };
  if (h >= 12 && h < 17) return { text: "Good afternoon", emoji: "🌤️" };
  if (h >= 17 && h < 22) return { text: "Good evening", emoji: "🌆" };
  return { text: "Late night grind", emoji: "🌙" };
}

const DAILY_LINES = [
  "Small quests, done daily, build legends.",
  "You don't need motivation. You need the next rep.",
  "Every level starts at 0 XP.",
  "Discipline is choosing your future self.",
  "One quest today beats ten tomorrow.",
  "Heroes aren't born. They're leveled.",
  "Show up. Even on the low-XP days.",
  "The grind is the game.",
  "Progress, not perfection.",
  "Today is a new save point.",
];

// Same line all day, changes at midnight (uses the day number since 1970)
export function dailyLine(date = new Date()) {
  const dayNumber = Math.floor((date.getTime() - date.getTimezoneOffset() * 60000) / 86400000);
  return DAILY_LINES[dayNumber % DAILY_LINES.length];
}
