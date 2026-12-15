import { FocusPanel } from "../components/FocusPanel";
import AppShell from "../components/AppShell";
import { useAuth } from "../context/AuthContext";
import { label, usePlan, weeklyTotal } from "../context/Planner";
import { greetingFor } from "../lib/game";
import { Meter, Week, Streak } from "../components/Overview";
import Tasks from "../components/Tasks";
import { CalendarDays, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const { user } = useAuth(),
    { data } = usePlan();
  const day = data?.week.find((d) => d.date === data.today);
  const name = user?.profile?.displayName || user?.email.split("@")[0];
  const week = weeklyTotal(data?.week ?? []);
  return (
    <AppShell>
      {data && !day && <p role="status">Loading today…</p>}
      {day && data && (
        <>
          <header className="line greeting">
            <div>
              <h1>
                {greetingFor().text}, <span className="profileName">{name}</span>
              </h1>
              <p>
                <CalendarDays />
                {label(day.date, { weekday: "long" })}, {label(day.date, { day: "numeric", month: "long" })}
              </p>
            </div>
            <Streak />
          </header>
          <section className="daily" aria-live="polite">
            {day.rest ? (
              <>
                <h2>Sunday · Rest day</h2>
                <p>Take today off. Your streak carries over to Monday.</p>
              </>
            ) : (
              <>
                <Meter title="Today’s progress" days={[day]} />
                <p>
                  {day.tasks.filter((t) => t.done && t.points).length} of 4 main tasks complete
                  {day.tasks.find((t) => !t.points)?.done ? " · Bonus complete" : ""}
                </p>
              </>
            )}
          </section>
          {data.transition && (
            <p className="planNote">
              From today, four main tasks earn 5 points each. Extra tasks stay on your list without points. Earlier
              scores are unchanged.
            </p>
          )}
          <FocusPanel idle={!day.rest} />
          <Tasks day={day} key={day.date} />
          <section className="paper weekly">
            <Meter title="This week" weekly days={data.week} />
            <Week />
            <div className="line foot">
              <span>
                {week.target
                  ? week.earned > week.target / 2
                    ? "Weekly goal reached"
                    : "Goal · Over 60 points"
                  : "No planned points"}
              </span>
              <Link to="/planner">
                Weekly planner <ArrowUpRight />
              </Link>
            </div>
          </section>
        </>
      )}
    </AppShell>
  );
}
