import { Link } from "react-router-dom";
import AppShell from "../components/AppShell";
import { Calendar, Meter, Streak } from "../components/Overview";
import { usePlan, label, total, weeklyTotal, type Day } from "../context/Planner";
function percent(d: ReturnType<typeof total>) {
  return d.target ? Math.round((100 * d.earned) / d.target) : 0;
}
function chart(days: Day[]) {
  const max = Math.max(1, ...days.map((d) => d.target));
  return (
    <div className="bars">
      {days.map((d) => (
        <div key={d.date}>
          <small>{d.rest ? "Rest day" : d.earned}</small>
          <div style={{ height: (100 * d.target) / max + "%" }}>
            <i style={{ height: percent(d) + "%" }} />
          </div>
          <small>{label(d.date, { weekday: "short" })}</small>
        </div>
      ))}
    </div>
  );
}
export default function Review() {
  const { data } = usePlan();
  const history = data?.history ?? [],
    all = total(history),
    minutes = Math.floor(all.ms / 60000);
  const months = [...new Set(history.map((h) => h.date.slice(0, 7)))].reverse();
  const today = history.at(-1);
  return (
    <AppShell>
      <div className="line">
        <h1>Progress</h1>
        <Streak />
      </div>
      {data && today && data.week.some((d) => d.date === data.today) && (
        <>
          <p className="sub">
            {today.rest ? "Sunday · Rest day" : "Today · " + today.earned + " / " + today.target + " points"}
          </p>
          <div className="paper report">
            <Meter title={"This week · " + percent(weeklyTotal(data.week)) + "%"} weekly days={data.week} />
            {chart(data.week)}
          </div>
          <h2>All time</h2>
          <div className="metrics">
            {[
              [all.count, "Tasks done"],
              [
                minutes
                  ? (minutes >= 60 ? Math.floor(minutes / 60) + "h " : "") + (minutes % 60) + "m"
                  : Math.floor(all.ms / 1000) + "s",
                "Focused",
              ],
              [percent(all) + "%", "Completion"],
              [data.current, "Current streak"],
              [data.longest, "Longest streak"],
            ].map(([v, k]) => (
              <div key={k}>
                <b>{v}</b>
                {k}
              </div>
            ))}
          </div>
          <div className="paper report">
            <h2>Monthly points</h2>
            <p className="sub">Through today</p>
            {months.map((m) => {
              const days = history.filter((d) => d.date.startsWith(m)),
                s = total(days);
              return (
                <div key={m} className="month">
                  <Meter
                    title={label(m + "-01", { month: "short", year: "numeric" }) + " · " + percent(s) + "%"}
                    days={days}
                  />
                </div>
              );
            })}
          </div>
          <div className="paper report">
            <h2>Daily activity</h2>
            <Calendar />
            <p className="sub">Green · complete &nbsp; Indigo · partial</p>
          </div>
          <Link className="soft" to="/xp">
            View quest XP &amp; history →
          </Link>
        </>
      )}
    </AppShell>
  );
}
