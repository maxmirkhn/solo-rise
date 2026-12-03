// DemoHero: the PLAYABLE hero card on the landing page — no account needed.
// Visitors tick 3 sample quests and watch XP, stats, streak and level change,
// exactly like the real app. After a level-up, a "keep your hero, sign up" box appears.
//
// Everything happens in the browser (no server calls), so it's instant and can't error.
// Progress is remembered in browser storage so a returning visitor sees their demo hero.
import { useEffect, useRef, useState } from "react";
import { XP_PER_LEVEL, XP_PER_STAT_POINT, getRank, getStat } from "../lib/game";
import Avatar from "./Avatar";
import Button from "./Button";
import Icon from "./Icon";
import ResetCountdown from "./ResetCountdown";
import StatBars from "./StatBars";
import StreakBadge from "./StreakBadge";
import XpRing from "./XpRing";

/* ---------- Demo content ---------- */
const DEMO_QUESTS = [
  { id: "pushups", title: "20 push-ups", stat: "strength", xp: 20 },
  { id: "read", title: "Read 10 pages", stat: "intelligence", xp: 30 },
  { id: "focus", title: "1 hour, no phone", stat: "discipline", xp: 20 },
];
const START_XP = 60; // Level 1, 60/100 → the 2nd or 3rd tick causes a level-up
const BASE_STATS: Record<string, number> = { strength: 4, intelligence: 6, discipline: 5, creativity: 3, consistency: 2 };

/* ---------- Browser storage (wrapped: private mode etc. must never break the page) ---------- */
const STORAGE_KEY = "solo-rise:demo";
function loadDone(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter((id) => DEMO_QUESTS.some((q) => q.id === id)) : [];
  } catch {
    return [];
  }
}
function saveDone(done: string[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(done));
  } catch {
    /* ignore */
  }
}

export default function DemoHero() {
  const [done, setDone] = useState<string[]>(loadDone);
  const [float, setFloat] = useState<{ id: string; text: string } | null>(null); // "+20 XP"
  const [levelUp, setLevelUp] = useState(false); // little LEVEL UP burst inside the card
  const timers = useRef<number[]>([]);

  useEffect(() => saveDone(done), [done]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []); // cleanup timers on leave

  // Everything below is calculated from which quests are ticked
  const totalXp = START_XP + DEMO_QUESTS.filter((q) => done.includes(q.id)).reduce((s, q) => s + q.xp, 0);
  const level = Math.floor(totalXp / XP_PER_LEVEL) + 1;
  const xpInLevel = totalXp % XP_PER_LEVEL;
  const rank = getRank(level);
  const stats = { ...BASE_STATS };
  DEMO_QUESTS.filter((q) => done.includes(q.id)).forEach((q) => (stats[q.stat] += q.xp / XP_PER_STAT_POINT));
  const reachedLevel2 = level >= 2;

  function later(fn: () => void, ms: number) {
    timers.current.push(window.setTimeout(fn, ms));
  }

  function toggle(id: string) {
    const quest = DEMO_QUESTS.find((q) => q.id === id)!;
    if (done.includes(id)) {
      setDone(done.filter((d) => d !== id)); // untick
      return;
    }
    const before = level;
    const next = [...done, id];
    setDone(next);
    setFloat({ id, text: `+${quest.xp} XP` });
    later(() => setFloat(null), 1200);
    // Did this tick push XP past the next 100?
    const newXp = totalXp + quest.xp;
    if (Math.floor(newXp / XP_PER_LEVEL) + 1 > before) {
      setLevelUp(true);
      later(() => setLevelUp(false), 1800);
    }
  }

  return (
    <div className="w-full max-w-md">
      {/* ================= THE CARD ================= */}
      <div className="glow-border relative overflow-hidden rounded-3xl p-5 shadow-glow sm:p-6">
        {/* Soft corner glow in the rank color */}
        <div className="pointer-events-none absolute -top-16 -right-16 h-44 w-44 rounded-full blur-3xl transition-colors duration-700" style={{ backgroundColor: `${rank.color}30` }} />

        {/* Top: avatar in XP ring, name, level */}
        <div className="relative flex items-center gap-4">
          <XpRing percent={xpInLevel} size={84} color={rank.color}>
            <Avatar id="mage" size="md" />
          </XpRing>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] transition-colors" style={{ color: rank.color }}>
              {rank.title}
            </p>
            <p className="truncate text-xl font-extrabold tracking-tight">Your Hero</p>
            <p className="text-sm text-muted">
              <span className="font-semibold text-text">{xpInLevel}</span> / {XP_PER_LEVEL} XP
            </p>
          </div>
          <div className="text-center">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted">Level</p>
            <p key={level} className="animate-pop-in text-4xl font-extrabold leading-none text-gradient">
              {level}
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="relative mt-5">
          <StatBars stats={stats} />
        </div>

        {/* Streak + reset countdown */}
        <div className="relative mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-4 text-xs">
          {done.length > 0 ? (
            <StreakBadge days={1} />
          ) : (
            <span className="rounded-full border border-border px-3 py-1 font-semibold text-muted">🔥 Start your streak</span>
          )}
          <span className="text-muted">
            Quests reset in <ResetCountdown className="font-semibold text-text" />
          </span>
        </div>

        {/* LEVEL UP burst over the card */}
        {levelUp && (
          <div className="absolute inset-0 z-10 grid animate-pop-in place-items-center bg-bg/85 backdrop-blur-sm" role="status">
            <div className="text-center">
              <p className="text-sm font-extrabold tracking-[0.3em] text-gradient">LEVEL UP!</p>
              <p className="animate-level-pop text-7xl font-extrabold text-gradient">{level}</p>
            </div>
          </div>
        )}
      </div>

      {/* ================= TRY-IT QUESTS ================= */}
      <div className="mt-4 rounded-2xl border border-border bg-surface/70 p-4 backdrop-blur-sm">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-bold">
            Try it <span className="font-normal text-muted">— tap a quest 👇</span>
          </p>
          <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-semibold text-primary">No sign up</span>
        </div>

        <ul className="space-y-2">
          {DEMO_QUESTS.map((q) => {
            const stat = getStat(q.stat);
            const isDone = done.includes(q.id);
            return (
              <li key={q.id} className="relative">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={isDone}
                  onClick={() => toggle(q.id)}
                  className="flex w-full items-center gap-3 rounded-xl border border-transparent bg-surface-2/50 px-3 py-2.5 text-left transition-all hover:border-primary/40 active:scale-[0.99] cursor-pointer"
                >
                  <span
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 transition-all"
                    style={{ borderColor: stat.color, backgroundColor: isDone ? stat.color : "transparent", boxShadow: isDone ? `0 0 12px ${stat.color}80` : "none" }}
                  >
                    {isDone && <Icon name="check" className="h-4 w-4 animate-pop-in text-bg" />}
                  </span>
                  <span className={`flex-1 text-sm font-semibold ${isDone ? "text-muted line-through" : ""}`}>{q.title}</span>
                  <span className="text-xs" style={{ color: stat.color }}>
                    {stat.emoji}
                  </span>
                  <span className="w-12 text-right text-xs font-bold text-primary">+{q.xp} XP</span>
                </button>
                {float?.id === q.id && (
                  <span className="pointer-events-none absolute -top-2 left-10 animate-xp-float rounded-md bg-surface-2 px-2 py-0.5 text-xs font-extrabold text-primary shadow-glow">
                    {float.text}
                  </span>
                )}
              </li>
            );
          })}
        </ul>

        {/* After the level-up: invite to sign up */}
        {reachedLevel2 ? (
          <div className="mt-4 animate-fade-up rounded-xl border border-primary/40 bg-primary/10 p-4 text-center">
            <p className="font-bold">🎉 Your hero reached Level {level}!</p>
            <p className="mt-1 text-sm text-muted">This was a demo. Create a free account to keep leveling up for real.</p>
            <Button to="/signup" className="mt-3 w-full">
              Keep my hero — sign up free
            </Button>
            <button type="button" onClick={() => setDone([])} className="mt-2 text-xs text-muted hover:text-text cursor-pointer">
              Reset demo
            </button>
          </div>
        ) : (
          <p className="mt-3 text-center text-xs text-muted">Every quest gives XP. Every 100 XP = 1 level.</p>
        )}
      </div>
    </div>
  );
}
