// HeroAwakens: a short full-screen intro played once, right after onboarding.
// The hero's avatar pulses with a glow, "<Name> has awakened" fades in, then it all fades out.
import { useEffect } from "react";
import Avatar from "./Avatar";

const DURATION_MS = 2400; // must match the awaken-out animation timing in index.css

export default function HeroAwakens({ name, avatar, onDone }: { name: string; avatar: string | null; onDone: () => void }) {
  // After the animation ends, tell the parent to remove this overlay
  useEffect(() => {
    const timer = setTimeout(onDone, DURATION_MS);
    return () => clearTimeout(timer); // cleanup if the component goes away early
  }, [onDone]);

  return (
    <div
      className="fixed inset-0 z-[100] grid animate-awaken-out place-items-center bg-bg px-4"
      role="status"
      onClick={onDone} // tap to skip
    >
      {/* Big soft glow behind the avatar */}
      <div className="pointer-events-none absolute h-80 w-80 rounded-full bg-accent/25 blur-3xl" />

      <div className="relative flex flex-col items-center text-center">
        <div className="animate-awaken-pulse rounded-3xl">
          <Avatar id={avatar} size="xl" />
        </div>
        <p className="mt-8 animate-fade-up text-sm font-semibold uppercase tracking-[0.3em] text-primary" style={{ animationDelay: "300ms" }}>
          Level 1 · Novice
        </p>
        <h1 className="mt-2 animate-fade-up text-3xl font-extrabold tracking-tight sm:text-4xl" style={{ animationDelay: "500ms" }}>
          {name} has <span className="text-gradient">awakened</span>
        </h1>
      </div>
    </div>
  );
}
