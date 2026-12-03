// YesterdayRecap (P7 idea): one line on Home — "Yesterday: 4 quests · +90 XP · 💪 Strength +6".
// Shows once per day (the first time you open Home), and only if you did something yesterday.
// The ✕ hides it right away.
import { useEffect, useState } from "react";
import { api, type ProgressData } from "../lib/api";
import { getStat } from "../lib/game";

const STORAGE_KEY = "solo-rise:recap-seen"; // remembers which day's recap was already shown

// Browser storage can fail (private mode etc.) — never let that break the page
function readSeen() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}
function writeSeen(date: string) {
  try {
    localStorage.setItem(STORAGE_KEY, date);
  } catch {
    /* ignore */
  }
}

export default function YesterdayRecap() {
  const [recap, setRecap] = useState<ProgressData["yesterday"] | null>(null);

  useEffect(() => {
    api<ProgressData>("/progress")
      .then((data) => {
        const y = data.yesterday;
        if (y.quests > 0 && readSeen() !== y.date) {
          setRecap(y);
          writeSeen(y.date); // next time you open Home today, it won't show again
        }
      })
      .catch(() => {}); // the recap is a bonus — ignore errors
  }, []);

  if (!recap) return null;
  const stat = recap.topStat ? getStat(recap.topStat.stat) : null;

  return (
    <div className="mb-6 flex animate-fade-up items-center gap-3 rounded-2xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm">
      <span aria-hidden="true">📜</span>
      <p className="flex-1">
        <span className="font-semibold">Yesterday:</span> {recap.quests} quest{recap.quests === 1 ? "" : "s"} · +{recap.xp} XP
        {stat && recap.topStat && (
          <>
            {" · "}
            <span style={{ color: stat.color }}>
              {stat.emoji} {stat.name} +{recap.topStat.points}
            </span>
          </>
        )}
      </p>
      <button type="button" onClick={() => setRecap(null)} className="rounded-lg px-2 text-muted hover:text-text cursor-pointer" aria-label="Hide recap">
        ✕
      </button>
    </div>
  );
}
