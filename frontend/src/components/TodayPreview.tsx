import { useEffect, useState } from "react";
import { Check, Pause, Play, RotateCcw } from "lucide-react";
import { DURATIONS, formatTime } from "../lib/pomodoro";
import { Bloom } from "./Bloom";
import { PointsMeter } from "./Overview";

// Hardest first: the top task earns the most (the real app splits 20 points the same way)
const samples = ["Solve 10 practice questions", "Revise yesterday’s notes", "Watch one lesson", "Plan tomorrow"];
const POINTS = [8, 6, 4, 2];
const duration = DURATIONS.focus * 1000;

// The public preview has no account, API, or storage. Reloading always starts a fresh sample day.
export default function TodayPreview() {
  const [done, setDone] = useState<string[]>([]);
  const [session, setSession] = useState<{ task: string; end: number | null; remaining: number } | null>(null);
  const [now, setNow] = useState(0);
  const end = session?.end;
  useEffect(() => {
    if (!end) return;
    function tick() {
      const time = Date.now();
      setNow(time);
      if (end && time >= end) setSession((s) => (s?.end === end ? { ...s, end: null, remaining: 0 } : s));
    }
    const interval = setInterval(tick, 500);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [end]);
  const next = session?.task ?? samples.find((task) => !done.includes(task));
  const remaining = end ? Math.max(0, end - now) : (session?.remaining ?? duration);
  function toggleTimer() {
    if (!next) return;
    const time = Date.now();
    setNow(time);
    if (end) setSession({ task: next, end: null, remaining: Math.max(0, end - time) });
    else setSession({ task: next, end: time + (remaining || duration), remaining: remaining || duration });
  }
  return (
    <section className="todayPreview paper" aria-label="Interactive Today preview">
      <div className="line previewCaption">
        <strong>Today preview</strong>
        <span>Sample tasks · Not saved</span>
      </div>
      <div className="daily" aria-live="polite">
        <PointsMeter
          title="Today’s progress"
          earned={samples.reduce((n, t, i) => n + (done.includes(t) ? POINTS[i] : 0), 0)}
          target={20}
        />
        <p>{done.length} of 4 main tasks complete</p>
      </div>
      {next && (
        <div className="focusPanel">
          <Bloom progress={1 - remaining / duration} />
          <div className="focusName">
            <small>Focus · {formatTime(Math.ceil(remaining / 1000))}</small>
            <strong>{remaining === 0 ? "Focus session complete" : next}</strong>
          </div>
          <button className="growButton" onClick={toggleTimer}>
            {end ? <Pause /> : <Play />}
            {end ? "Pause" : !remaining ? "Restart" : session ? "Resume" : "Start focus"}
          </button>
          {session && (
            <button className="tool" aria-label="Reset sample timer" onClick={() => setSession(null)}>
              <RotateCcw />
            </button>
          )}
        </div>
      )}
      <h3>Today’s tasks</h3>
      {samples.map((task, i) => {
        const checked = done.includes(task);
        return (
          <button
            key={task}
            role="checkbox"
            aria-checked={checked}
            className={"task " + (checked ? "done" : "")}
            onClick={() => {
              if (session?.task === task) setSession(null);
              setDone((items) => (items.includes(task) ? items.filter((t) => t !== task) : [...items, task]));
            }}
          >
            <span className="tick">
              <span>{checked && <Check />}</span>
            </span>
            <span className="taskname">{task}</span>
            <span className="points">{POINTS[i]} pts</span>
          </button>
        );
      })}
    </section>
  );
}
