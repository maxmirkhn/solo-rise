// ChallengeBanner: on the Dashboard. Shows today's challenge lesson, or invites you to start one.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, type ChallengesData } from "../lib/api";

export default function ChallengeBanner() {
  const [data, setData] = useState<ChallengesData | null>(null);

  useEffect(() => {
    api<ChallengesData>("/challenges").then(setData, () => {}); // banner is optional: ignore errors
  }, []);

  if (!data) return null;
  const c = data.current;

  // No challenge yet → invite
  if (!c || c.status === "completed") {
    const picks = data.templates.slice(0, 3);
    return (
      <Link
        to="/challenges"
        className="mb-6 flex animate-fade-up items-center gap-4 rounded-2xl border border-border bg-surface/70 p-4 transition-all hover:-translate-y-0.5 hover:border-primary/50"
      >
        <span className="flex -space-x-2 text-2xl">
          {picks.map((t) => (
            <span key={t.key} className="grid h-10 w-10 place-items-center rounded-full border-2 border-bg" style={{ backgroundColor: `${t.color}33` }}>
              {t.emoji}
            </span>
          ))}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-bold">{c ? "Ready for your next challenge?" : "Try a 7-day challenge"}</p>
          <p className="text-sm text-muted">Phone Reset, Mentality Reset and more. Just follow the plan.</p>
        </div>
        <span className="text-primary">→</span>
      </Link>
    );
  }

  // Active challenge → today's lesson
  const today = c.days[c.dayNumber - 1];
  return (
    <Link
      to="/challenges"
      className="mb-6 flex animate-fade-up items-center gap-4 rounded-2xl border bg-surface/70 p-4 transition-all hover:-translate-y-0.5"
      style={{ borderColor: `${c.color}66` }}
    >
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl text-2xl" style={{ backgroundColor: `${c.color}22` }}>
        {c.emoji}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold tracking-widest uppercase" style={{ color: c.color }}>
          {c.title} · Day {c.dayNumber}/{c.totalDays}
        </p>
        {today && <p className="truncate font-bold">{today.title}</p>}
        {today?.tip && <p className="line-clamp-2 text-sm text-muted">{today.tip}</p>}
      </div>
      <span style={{ color: c.color }}>→</span>
    </Link>
  );
}
