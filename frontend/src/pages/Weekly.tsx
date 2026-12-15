import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, Copy } from "lucide-react";
import AppShell from "../components/AppShell";
import { Modal } from "../components/Modal";
import { Week, Meter } from "../components/Overview";
import Tasks from "../components/Tasks";
import { label, shift, usePlan } from "../context/Planner";
export default function Weekly() {
  const { data, send, busy, error } = usePlan();
  const [params] = useSearchParams();
  const [copy, set] = useState<"day" | "week">();
  const raw = params.get("date") ?? "";
  const day = data?.week.find((d) => d.date === (/^\d{4}-\d\d-\d\d$/.test(raw) ? raw : data.today));
  const monday = data?.week[0].date;
  return (
    <AppShell>
      <h1>Weekly planner</h1>
      {data && !day && !error && <p role="status">Loading week…</p>}
      {data && day && monday && (
        <>
          <div className="line period">
            <Link className="tool" aria-label="Previous week" to={"/planner?date=" + shift(day.date, -7)}>
              <ChevronLeft />
            </Link>
            <strong>
              {label(monday)} – {label(shift(monday, 6), { day: "numeric", month: "short", year: "numeric" })}
            </strong>
            <Link className="tool" aria-label="Next week" to={"/planner?date=" + shift(day.date, 7)}>
              <ChevronRight />
            </Link>
          </div>
          <section className="paper weekly">
            <Meter title="Weekly points" weekly days={data.week} />
            <Week selected={day.date} />
          </section>
          <div className="actions planning">
            <Link to="/planner">Today</Link>
            <button onClick={() => set("day")}>
              <Copy />
              Copy day
            </button>
            {shift(monday, 6) >= data.today && shift(monday, -1) >= data.history[0].date && (
              <button onClick={() => set("week")}>Reuse previous week</button>
            )}
          </div>
          <Tasks day={day} key={day.date} />
          {copy && (
            <Modal title="Copy plan" close={() => set(undefined)}>
              <form
                className="stack"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const week = copy === "week";
                  const dest = String(new FormData(e.currentTarget).get("to"));
                  if (
                    await send({
                      kind: "copy",
                      date: week ? shift(monday, -7) : day.date,
                      to: week ? monday : dest,
                      week,
                    })
                  )
                    set(undefined);
                }}
              >
                <h2>{copy === "week" ? "Reuse previous week?" : "Copy " + label(day.date)}</h2>
                {copy === "day" && (
                  <label>
                    Copy to
                    <input
                      name="to"
                      type="date"
                      required
                      min={data.today}
                      defaultValue={shift(day.date < data.today ? data.today : day.date, 1)}
                    />
                  </label>
                )}
                <p>
                  This replaces scheduled tasks on the destination dates. Past days stay unchanged. Completed work is
                  protected.
                </p>
                {error && <p role="alert">{error}</p>}
                <button disabled={busy} className="primary">
                  Copy plan
                </button>
              </form>
            </Modal>
          )}
        </>
      )}
    </AppShell>
  );
}
