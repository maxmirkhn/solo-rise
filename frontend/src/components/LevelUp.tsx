// LevelUp: full-screen "LEVEL UP!" celebration. Plays when a quest pushes XP past 100.
// Shows the new level bouncing in, and "New rank: ..." if the rank changed too.
import { useEffect } from "react";
import { getRank } from "../lib/game";

const DURATION_MS = 3000; // must match --animate-level-out in index.css

export default function LevelUp({ level, previousLevel, onDone }: { level: number; previousLevel: number; onDone: () => void }) {
  const rank = getRank(level);
  const rankChanged = rank.title !== getRank(previousLevel).title;

  useEffect(() => {
    const timer = setTimeout(onDone, DURATION_MS);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <div
      className="fixed inset-0 z-[100] grid animate-level-out place-items-center bg-bg/90 px-4 backdrop-blur-sm"
      role="status"
      aria-live="assertive"
      onClick={onDone} // tap to skip
    >
      {/* Glow in the rank color */}
      <div className="pointer-events-none absolute h-96 w-96 rounded-full blur-3xl" style={{ backgroundColor: `${rank.color}40` }} />

      <div className="relative flex flex-col items-center text-center">
        <p className="animate-fade-up text-2xl font-extrabold tracking-[0.25em] text-gradient sm:text-3xl">LEVEL UP!</p>

        {/* Big level number inside a pulsing ring */}
        <div className="relative my-8 grid h-40 w-40 place-items-center">
          <span className="absolute inset-0 animate-ping rounded-full border-4 opacity-40" style={{ borderColor: rank.color }} />
          <div
            className="grid h-40 w-40 animate-level-pop place-items-center rounded-full border-4 bg-surface"
            style={{ borderColor: rank.color, boxShadow: `0 0 60px ${rank.color}80`, animationDelay: "200ms" }}
          >
            <span className="text-6xl font-extrabold" style={{ color: rank.color }}>
              {level}
            </span>
          </div>
        </div>

        {rankChanged ? (
          <p className="animate-fade-up text-lg font-bold" style={{ animationDelay: "500ms" }}>
            New rank: <span style={{ color: rank.color }}>{rank.title}</span>
          </p>
        ) : (
          <p className="animate-fade-up text-muted" style={{ animationDelay: "500ms" }}>
            You're getting stronger. Keep rising.
          </p>
        )}
      </div>
    </div>
  );
}
