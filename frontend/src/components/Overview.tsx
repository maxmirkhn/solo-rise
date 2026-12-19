import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { usePlan, dateOf, label, shift, total, weeklyTotal, type Day } from "../context/Planner";

export function Meter({ title, days, weekly }: { title: string; days: Day[]; weekly?: boolean }) {
  return <PointsMeter title={title} {...(weekly ? weeklyTotal(days) : total(days))} />;
}

export function PointsMeter({ title, earned, target }: { title: string; earned: number; target: number }) {
  const pct = target ? Math.min(100, (100 * earned) / target) : 0;
  return (
    <>
      <div className="line">
        <h2>{title}</h2>
        <span className="score">
          <b>{earned}</b> / {target} <small>pts</small>
        </span>
      </div>
      <div
        className="track"
        role="progressbar"
        aria-label={title}
        aria-valuetext={earned + " of " + target + " points"}
        aria-valuenow={Math.round(pct)}
      >
        <div style={{ width: pct + "%" }} />
      </div>
    </>
  );
}
export function Week({ selected }: { selected?: string }) {
  const { data } = usePlan();
  return (
    <div className="week">
      {data!.week.map((d) => {
        const state = d.rest
          ? "rest"
          : d.qualified
            ? "complete"
            : d.earned
              ? "partial"
              : d.date < data!.history[0]?.date
                ? "unplanned"
                : d.date < data!.today
                  ? "missed"
                  : d.date === data!.today
                    ? "today"
                    : "upcoming";
        return (
          <Link
            to={"/planner?date=" + d.date}
            key={d.date}
            aria-current={d.date === (selected ?? data!.today) ? "date" : undefined}
            className={state}
            title={
              d.rest ? "Sunday · Rest day" : label(d.date) + " · " + d.earned + "/" + d.target + " points · " + state
            }
          >
            <span>{label(d.date, { weekday: "short" })}</span>
            {d.rest ? (
              <small>Rest day</small>
            ) : selected ? (
              <strong>{dateOf(d.date).getDate()}</strong>
            ) : (
              <b
                style={{
                  background:
                    "conic-gradient(currentColor " + (d.target ? (100 * d.earned) / d.target : 0) + "%, var(--ring) 0)",
                }}
              >
                <i>{d.earned}</i>
              </b>
            )}
            {selected && !d.rest && (
              <small>
                {d.earned}/{d.target}
              </small>
            )}
          </Link>
        );
      })}
    </div>
  );
}
export function Calendar({ streak = false }: { streak?: boolean }) {
  const { data } = usePlan();
  const [offset, set] = useState(0);
  const start = dateOf(data!.today);
  start.setDate(1);
  start.setMonth(start.getMonth() + offset);
  const month = start.getFullYear() + "-" + String(start.getMonth() + 1).padStart(2, "0");
  const days = data!.history.filter((d) => d.date.startsWith(month));
  const length = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
  return (
    <div className="calendar">
      <div className="line">
        <button
          aria-label="Previous month"
          className="tool"
          disabled={month <= data!.history[0]?.date.slice(0, 7)}
          onClick={() => set(offset - 1)}
        >
          <ChevronLeft />
        </button>
        <strong>{start.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</strong>
        <button aria-label="Next month" className="tool" disabled={!offset} onClick={() => set(offset + 1)}>
          <ChevronRight />
        </button>
      </div>
      <div className="grid7">
        {"MTWTFSS".split("").map((v, i) => (
          <small key={i}>{v}</small>
        ))}
        {Array.from({ length }, (_, i) => {
          const key = month + "-" + String(i + 1).padStart(2, "0"),
            day = days.find((d) => d.date === key);
          return (
            <span
              key={i}
              title={day?.rest ? "Rest day" : day ? day.earned + " / " + day.target + " pts" : key}
              style={!i ? { gridColumnStart: ((start.getDay() + 6) % 7) + 1 } : undefined}
              className={(streak ? day?.active : day?.qualified) ? "hit" : day?.earned && !streak ? "some" : ""}
              aria-current={key === data!.today ? "date" : undefined}
            >
              {i + 1}
            </span>
          );
        })}
      </div>
    </div>
  );
}
export function Streak() {
  const [open, set] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => {
      if (!root.current?.contains(e.target as Node)) set(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        set(false);
        root.current?.querySelector("button")?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  const { data } = usePlan();
  if (!data) return null;
  const { current, longest, today, history, comeback } = data;
  return (
    <div className="streakWrap" ref={root}>
      <button className="flame" aria-expanded={open} aria-controls="streakDetails" onClick={() => set(!open)}>
        {current ? "Day " + current + " of rising" : "Day 1 starts today"}
      </button>
      {open && (
        <section id="streakDetails" className="streakDetails paper" aria-label="Streak details">
          <h2>Daily streak</h2>
          <p className="sub">
            {current} days current · {longest} days longest
          </p>
          <p>
            {comeback && !comeback.done
              ? "Focus for " + comeback.goal / 60000 + " minutes " + (comeback.rest ? "tomorrow" : "today") + " to continue your streak."
              : history.at(-1)?.rest
                ? "Rest day · Your streak is safe."
                : history.at(-1)?.active
                  ? "Today counts. Your streak is safe."
                  : "Finish one round to keep your streak today."}
          </p>
          <div className="grid7 recent">
            {Array.from({ length: 7 }, (_, i) => {
              const d = shift(today, i - 6);
              return (
                <span key={d} className={history.find((h) => h.date === d)?.active ? "hit" : ""}>
                  {label(d, { weekday: "short" })}
                </span>
              );
            })}
          </div>
          <Calendar streak />
          <p className="sub">
            Green marks a streak day: one finished round of at least 5 minutes, or every task you planned. Sunday is for rest.
            If you miss one day, focus for 30 minutes the next day to continue.
          </p>
        </section>
      )}
    </div>
  );
}
