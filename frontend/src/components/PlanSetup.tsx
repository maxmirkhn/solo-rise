// One-time setup for an empty day: "Build your daily plan once".
// Inspired by the Nuclear System (20 points a day, hardest work earns the most), without the weekly
// rewriting: the tasks repeat Monday to Saturday by themselves. Points come from the order (see WEIGHTS
// in backend/src/planner.ts): 1 task = 20 · 2 = 12+8 · 3 = 10+6+4 · 4 = 8+6+4+2.
import { useState, type FormEvent } from "react";
import { Plus, Rocket, X } from "lucide-react";
import { usePlan } from "../context/Planner";

const WEIGHTS = [[20], [12, 8], [10, 6, 4], [8, 6, 4, 2]];
const HINTS = [
  { level: "Hardest", example: "e.g. Solve 10 practice questions" },
  { level: "Medium", example: "e.g. Revise yesterday’s notes" },
  { level: "Light", example: "e.g. Watch one lesson" },
  { level: "Lightest", example: "e.g. Plan tomorrow" },
];

export default function PlanSetup() {
  const { data, send, busy, error } = usePlan();
  const [rows, setRows] = useState(["", "", ""]);
  const [daily, setDaily] = useState(true);
  const day = data?.week.find((d) => d.date === data.today);
  if (!data || !day || day.rest || day.tasks.length) return null;

  const filled = rows.map((r) => r.trim()).filter(Boolean);
  const weights = WEIGHTS[Math.max(1, filled.length) - 1];
  // Points for each row: only filled rows share the 20 points, in their order
  let slot = 0;
  const pointsFor = rows.map((r) => (r.trim() ? weights[slot++] : null));

  async function start(e: FormEvent) {
    e.preventDefault();
    if (filled.length) await send({ kind: "setup", titles: filled, daily });
  }

  return (
    <form className="planSetup" onSubmit={start} aria-labelledby="setupTitle">
      <h2 id="setupTitle">Build your daily plan once</h2>
      <p>
        Every day is worth <b>20 points</b>. Put the hardest thing first, the one you keep avoiding. It earns the most.
      </p>
      <ol>
        {rows.map((value, i) => (
          <li key={i}>
            <span className="level">{HINTS[i].level}</span>
            <input
              aria-label={HINTS[i].level + " task"}
              placeholder={HINTS[i].example}
              maxLength={160}
              value={value}
              autoFocus={i === 0}
              onChange={(e) => setRows(rows.map((r, j) => (j === i ? e.target.value : r)))}
            />
            <span className="setupPoints" aria-live="polite">
              {pointsFor[i] !== null ? pointsFor[i] + " pts" : "–"}
            </span>
            {rows.length > 1 && (
              <button
                type="button"
                className="tool"
                aria-label={"Remove " + HINTS[i].level.toLowerCase() + " task"}
                onClick={() => setRows(rows.filter((_, j) => j !== i))}
              >
                <X />
              </button>
            )}
          </li>
        ))}
      </ol>
      {rows.length < 4 && (
        <button type="button" className="plainLink" onClick={() => setRows([...rows, ""])}>
          <Plus /> Add another task
        </button>
      )}
      <label>
        <input type="checkbox" checked={daily} onChange={(e) => setDaily(e.target.checked)} />
        Repeat every day, Monday to Saturday (Sunday is rest)
      </label>
      <button className="growButton big" disabled={busy || !filled.length}>
        <Rocket />
        Start my plan
      </button>
      <small>One task is fine too. You can change your plan any time in “See my full day”.</small>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
