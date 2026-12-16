// Shown the day after a missed day: focus for 30 minutes today and the streak continues.
import { Flame } from "lucide-react";
import { usePlan } from "../context/Planner";

export default function Comeback() {
  const { data } = usePlan();
  const c = data?.comeback;
  if (!c) return null;
  const goal = c.goal / 60000,
    done = Math.min(goal, Math.floor(c.ms / 60000));
  const streak = c.days + "-day streak";
  return (
    <section className="comeback" aria-label="Streak challenge">
      <Flame fill="#ff9636" />
      <div>
        <h2>{c.done ? "Streak saved!" : "You missed a day. Your streak isn’t lost."}</h2>
        <p>
          {c.done
            ? "Great comeback. You are on a " + streak + "."
            : c.rest
              ? "Rest today. Tomorrow, focus for " + goal + " minutes to continue your " + streak + "."
              : "Today’s challenge: focus for " + goal + " minutes to continue your " + streak + "."}
        </p>
        {!c.done && !c.rest && (
          <>
            <div
              className="track"
              role="progressbar"
              aria-label="Streak challenge"
              aria-valuemin={0}
              aria-valuemax={goal}
              aria-valuenow={done}
            >
              <div style={{ width: (100 * done) / goal + "%" }} />
            </div>
            <small>
              {done} of {goal} minutes
            </small>
          </>
        )}
      </div>
    </section>
  );
}
