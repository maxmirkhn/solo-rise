import { useState } from "react";
import Comeback from "../components/Comeback";
import ForLater from "../components/ForLater";
import Pomodoro from "../components/Pomodoro";
import QuickAdd from "../components/QuickAdd";
import PlanSetup from "../components/PlanSetup";
import AppShell from "../components/AppShell";
import { useAuth } from "../context/AuthContext";
import { label, usePlan, weeklyTotal } from "../context/Planner";
import { nameOf } from "../lib/api";
import { Meter, Week, Streak } from "../components/Overview";
import Tasks from "../components/Tasks";
import ShareProgress from "../components/ShareProgress";
import { CalendarDays, ArrowUpRight, ChevronDown, ChevronUp } from "lucide-react";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const { user } = useAuth(),
    { data } = usePlan();
  const day = data?.week.find((d) => d.date === data.today);
  const name = nameOf(user);
  const week = weeklyTotal(data?.week ?? []);
  // Start with one task on screen. Everything else is one tap away.
  const [full, setFull] = useState(false);
  return (
    <AppShell>
      {data && !day && <p role="status">Loading today…</p>}
      {day && data && (
        <>
          <header className="line greeting">
            <div>
              <h1>
                One thing today, <span className="profileName">{name}</span>.
              </h1>
              <p>
                <CalendarDays />
                {label(day.date, { weekday: "long" })}, {label(day.date, { day: "numeric", month: "long" })}
              </p>
            </div>
            <div className="headerTools">
              <ShareProgress />
              <Streak />
            </div>
          </header>
          <Comeback />
          {!day.rest || data.timer ? <Pomodoro /> : null}
          {/* Nothing to add while a timer runs: one thing at a time */}
          {!data.timer && (
            <>
              <PlanSetup />
              <QuickAdd />
            </>
          )}
          {!day.rest && day.total > 0 && (
            <button className="fullDay" aria-expanded={full} onClick={() => setFull(!full)}>
              {full ? "Hide my full day" : "See my full day"}
              <span>
                {day.count} of {day.total} done
              </span>
              {full ? <ChevronUp /> : <ChevronDown />}
            </button>
          )}
          {((full && day.total > 0) || day.rest) && (
            <>
              <section className="daily" aria-live="polite">
                {day.rest ? (
                  <>
                    <h2>Sunday · Rest day</h2>
                    <p>Take today off. Sunday never breaks your streak.</p>
                  </>
                ) : (
                  <>
                    <Meter title="Today’s progress" days={[day]} />
                    <p>
                      {day.tasks.filter((t) => t.done && t.points).length} of {day.tasks.filter((t) => t.points).length} main
                      tasks complete
                      {day.tasks.find((t) => !t.points)?.done ? " · Bonus complete" : ""}
                    </p>
                  </>
                )}
              </section>
              {(data.transition || data.reweighted) && (
                <p className="planNote">
                  From today, your tasks share 20 points by order: the top task is the hardest and earns the most. Move a
                  task up to make it worth more. Earlier scores are unchanged.
                </p>
              )}
              <Tasks day={day} key={day.date} />
              <ForLater />
              <section className="paper weekly">
                <Meter title="This week" weekly days={data.week} />
                <Week />
                <div className="line foot">
                  <span>
                    {week.target
                      ? week.earned >= week.target
                        ? "Weekly goal reached"
                        : "Goal · " + week.target + " points"
                      : "No planned points"}
                  </span>
                  <Link to="/planner">
                    Weekly planner <ArrowUpRight />
                  </Link>
                </div>
              </section>
            </>
          )}
        </>
      )}
    </AppShell>
  );
}
