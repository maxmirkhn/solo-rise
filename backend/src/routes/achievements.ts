// Achievement routes — mounted under /api/achievements (see index.ts). Needs a logged-in user.
//   GET /  → { achievements: [{ id, title, description, emoji, category, progress, target, unlocked }] }
//
// Nothing new is stored: every badge is checked live from existing data
// (completions, streaks, level, Perfect Days, stats). No db:push needed.
import { Router } from "express";
import { prisma } from "../db";
import { requireAuth } from "../auth";
import { todayFor } from "../today";
import { getStatsAndStreak } from "./stats";

const router = Router();
router.use(requireAuth);

// The numbers each badge can be measured against
type Numbers = {
  quests: number; // total quest completions ever
  longestStreak: number;
  level: number;
  perfectDays: number;
  statsAboveZero: number; // how many of the 5 stats have at least 1 point
  topStat: number; // highest single stat
};

/* =====================================================================
   THE BADGES — add a new one by adding a line here
   ===================================================================== */
const BADGES: { id: string; title: string; description: string; emoji: string; category: string; target: number; measure: (n: Numbers) => number }[] = [
  // Quests
  { id: "first_quest", title: "First Quest", description: "Complete your first quest", emoji: "⚔️", category: "Quests", target: 1, measure: (n) => n.quests },
  { id: "quests_10", title: "Quest Hunter", description: "Complete 10 quests", emoji: "🗡️", category: "Quests", target: 10, measure: (n) => n.quests },
  { id: "quests_50", title: "Quest Veteran", description: "Complete 50 quests", emoji: "🛡️", category: "Quests", target: 50, measure: (n) => n.quests },
  { id: "quests_100", title: "Centurion", description: "Complete 100 quests", emoji: "🏛️", category: "Quests", target: 100, measure: (n) => n.quests },
  // Streaks
  { id: "streak_3", title: "On Fire", description: "Reach a 3 day streak", emoji: "🔥", category: "Streaks", target: 3, measure: (n) => n.longestStreak },
  { id: "streak_7", title: "7 Day Streak", description: "Reach a 7 day streak", emoji: "📅", category: "Streaks", target: 7, measure: (n) => n.longestStreak },
  { id: "streak_30", title: "Unstoppable", description: "Reach a 30 day streak", emoji: "☄️", category: "Streaks", target: 30, measure: (n) => n.longestStreak },
  // Levels
  { id: "level_5", title: "Rising Warrior", description: "Reach Level 5", emoji: "⭐", category: "Levels", target: 5, measure: (n) => n.level },
  { id: "level_10", title: "Level 10", description: "Reach Level 10", emoji: "🌟", category: "Levels", target: 10, measure: (n) => n.level },
  { id: "level_20", title: "Champion", description: "Reach Level 20", emoji: "👑", category: "Levels", target: 20, measure: (n) => n.level },
  // Perfect Days
  { id: "perfect_1", title: "Perfect Day", description: "Finish all your quests in one day (3+)", emoji: "✨", category: "Perfect Days", target: 1, measure: (n) => n.perfectDays },
  { id: "perfect_7", title: "Flawless", description: "Earn 7 Perfect Days", emoji: "💎", category: "Perfect Days", target: 7, measure: (n) => n.perfectDays },
  // Stats
  { id: "well_rounded", title: "Well-Rounded", description: "Get at least 1 point in all 5 stats", emoji: "🧭", category: "Stats", target: 5, measure: (n) => n.statsAboveZero },
  { id: "specialist", title: "Specialist", description: "Reach 50 points in any stat", emoji: "🎖️", category: "Stats", target: 50, measure: (n) => n.topStat },
];

/* ---------- GET / ---------- */
router.get("/", async (req, res) => {
  const userId = req.userId!;

  const [{ stats, streak }, quests, perfectDays, profile] = await Promise.all([
    getStatsAndStreak(userId, todayFor(req)),
    prisma.questCompletion.count({ where: { userId } }),
    prisma.dailyBonus.count({ where: { userId } }),
    prisma.profile.findUnique({ where: { userId }, select: { level: true } }),
  ]);

  const statValues = Object.values(stats);
  const numbers: Numbers = {
    quests,
    longestStreak: streak.longest,
    level: profile?.level ?? 1,
    perfectDays,
    statsAboveZero: statValues.filter((v) => v > 0).length,
    topStat: Math.max(0, ...statValues),
  };

  const achievements = BADGES.map(({ measure, ...badge }) => {
    const value = measure(numbers);
    return { ...badge, progress: Math.min(value, badge.target), unlocked: value >= badge.target };
  });

  res.json({ achievements });
});

export default router;
