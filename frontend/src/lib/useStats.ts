// useStats: a small "hook" that loads your stats, streak AND achievements, and can reload them.
//
//   const { data, achievements, reload, toast } = useStats();
//
// - data:         null while loading, then { stats, streak }
// - achievements: null while loading, then the list of badges (P6)
// - reload:       call after ticking a quest so the numbers update
// - toast:        "🔥 Streak saved! Day 6" (P5) and/or "🏆 Badge unlocked: First Quest" (P6)
import { useCallback, useEffect, useRef, useState } from "react";
import { api, type Achievement, type StatsData } from "./api";

export function useStats() {
  const [data, setData] = useState<StatsData | null>(null);
  const [achievements, setAchievements] = useState<Achievement[] | null>(null);
  const [toast, setToast] = useState("");
  // Last loaded values, to compare with the new ones (to know what just changed)
  const previous = useRef<StatsData | null>(null);
  const previousBadges = useRef<Achievement[] | null>(null);

  const reload = useCallback(async () => {
    try {
      const [next, badges] = await Promise.all([
        api<StatsData>("/stats"),
        api<{ achievements: Achievement[] }>("/achievements").then((r) => r.achievements),
      ]);
      const messages: string[] = [];

      // Today went from "not done" to "done" → celebrate (but not on the very first load)
      const before = previous.current;
      if (before && !before.streak.doneToday && next.streak.doneToday) {
        messages.push(next.streak.current === 1 ? "🔥 Streak started! Day 1" : `🔥 Streak saved! Day ${next.streak.current}`);
      }

      // Badges that were locked before and are unlocked now
      const oldBadges = previousBadges.current;
      if (oldBadges) {
        const wasUnlocked = new Set(oldBadges.filter((b) => b.unlocked).map((b) => b.id));
        badges
          .filter((b) => b.unlocked && !wasUnlocked.has(b.id))
          .forEach((b) => messages.push(`🏆 Badge unlocked: ${b.emoji} ${b.title}`));
      }

      if (messages.length) setToast(messages.join("  ·  "));
      previous.current = next;
      previousBadges.current = badges;
      setData(next);
      setAchievements(badges);
    } catch {
      // Stats are "nice to have" — if they fail, the rest of the page still works
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  // Hide the toast after 3 seconds
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  return { data, achievements, reload, toast };
}
