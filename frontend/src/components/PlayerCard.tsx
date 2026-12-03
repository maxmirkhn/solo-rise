// PlayerCard: the hero's card on the dashboard — avatar, name, level, rank and XP bar.
// Idea #1 (rank frames): the border + glow color comes from the rank,
// so the card visibly upgrades as you level (steel → blue → sky → violet → pink → gold).
// P5: also shows the streak badge + 5 mini stat bars (when `stats` is loaded).
import type { Profile, StatsData } from "../lib/api";
import { XP_PER_LEVEL, getRank, heroTitle, xpIntoLevel } from "../lib/game";
import Avatar from "./Avatar";
import XpRing from "./XpRing";
import StatBars from "./StatBars";
import StreakBadge from "./StreakBadge";

export default function PlayerCard({ profile, stats }: { profile: Profile; stats?: StatsData | null }) {
  const rank = getRank(profile.level);
  const xp = xpIntoLevel(profile.xp);
  const xpLeft = XP_PER_LEVEL - xp;
  const title = stats ? heroTitle(stats.stats) : null; // P7 idea: "The Scholar" etc. from your top stat

  return (
    <div
      className="relative animate-fade-up overflow-hidden rounded-3xl border-2 bg-surface/80 p-6 backdrop-blur-sm sm:p-8"
      // Colors come from the rank, so they're set with inline styles (hex + alpha, e.g. #4f7cff99)
      style={{ borderColor: `${rank.color}99`, boxShadow: `0 0 40px ${rank.color}33, inset 0 0 60px ${rank.color}0d` }}
    >
      {/* Soft glow in the corner, in the rank color */}
      <div className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full blur-3xl" style={{ backgroundColor: `${rank.color}26` }} />

      {/* Top: avatar + name + level */}
      <div className="relative flex items-center gap-4 sm:gap-5">
        {/* Avatar inside a ring that fills with XP toward the next level */}
        <XpRing percent={(xp / XP_PER_LEVEL) * 100} size={96} color={rank.color}>
          <Avatar id={profile.avatar} size="lg" />
        </XpRing>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: rank.color }}>
            {rank.title}
          </p>
          <h2 className="truncate text-2xl font-extrabold tracking-tight sm:text-3xl">{profile.displayName}</h2>
          <p className="truncate text-sm text-muted">
            @{profile.username}
            {title && <span className="font-semibold text-text/80"> · {title}</span>}
          </p>
        </div>
        {/* Level badge */}
        <div
          className="flex shrink-0 flex-col items-center rounded-2xl border px-3 py-2 sm:px-4"
          style={{ borderColor: `${rank.color}66`, backgroundColor: `${rank.color}14` }}
        >
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted">Level</span>
          <span className="text-2xl font-extrabold leading-none sm:text-3xl" style={{ color: rank.color }}>
            {profile.level}
          </span>
        </div>
      </div>

      {/* XP bar */}
      <div className="relative mt-8">
        <div className="mb-2 flex justify-between text-sm">
          <span className="font-semibold">XP</span>
          <span className="text-muted">
            {xp} / {XP_PER_LEVEL}
          </span>
        </div>
        <div
          className="h-3 overflow-hidden rounded-full bg-surface-2"
          role="progressbar"
          aria-valuenow={xp}
          aria-valuemin={0}
          aria-valuemax={XP_PER_LEVEL}
          aria-label="XP to next level"
        >
          <div className="h-full rounded-full bg-glow transition-all duration-700" style={{ width: `${Math.max(2, (xp / XP_PER_LEVEL) * 100)}%` }} />
        </div>
        <p className="mt-2 text-xs text-muted">
          {xpLeft} XP to Level {profile.level + 1}
          {rank.next && (
            <>
              {" · "}
              <span style={{ color: rank.next.color }}>{rank.next.title}</span> at Level {rank.next.minLevel}
            </>
          )}
        </p>
      </div>

      {/* Streak + mini stats (P5) — appear once stats have loaded */}
      {stats && (
        <div className="relative mt-6 border-t border-border/60 pt-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <StreakBadge days={stats.streak.current} />
            <span className="text-xs text-muted">Best: {stats.streak.longest}</span>
          </div>
          <StatBars stats={stats.stats} />
        </div>
      )}
    </div>
  );
}
