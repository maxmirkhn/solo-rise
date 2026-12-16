import { Bloom } from "./Bloom";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Pause, Play, Square, Maximize2 } from "lucide-react";

import { usePlan, type Task } from "../context/Planner";
import { formatTime, useCountdown, DURATIONS } from "../lib/pomodoro";

export function StartFocus({ task, close }: { task?: Task; close?: () => void }) {
  const { send, busy, data, error } = usePlan();
  const [minutes, setMinutes] = useState(String(DURATIONS.focus / 60));
  const [rest, setRest] = useState(false);
  return (
    <form
      className="stack"
      onSubmit={async (e) => {
        e.preventDefault();
        if (await send({ kind: "start", id: task?.id, seconds: Number(minutes) * 60, rest })) close?.();
      }}
    >
      <h2>{task?.title ?? "Start a session"}</h2>
      {data?.timer?.remaining ? (
        <>
          <p>A session is already in progress.</p>
          <Link className="primary" to="/focus" onClick={close}>
            View session
          </Link>
        </>
      ) : (
        <>
          {!task && (
            <div className="choices">
              {["Focus", "Break"].map((v, i) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={rest === !!i}
                  onClick={() => {
                    setRest(!!i);
                    setMinutes(String((i ? DURATIONS.break : DURATIONS.focus) / 60));
                  }}
                >
                  {v}
                </button>
              ))}
            </div>
          )}
          <div className="choices">
            {(rest ? [5, 10, 15] : [15, 25, 45, 60]).map((n) => (
              <button type="button" key={n} aria-pressed={Number(minutes) === n} onClick={() => setMinutes(String(n))}>
                {n} min
              </button>
            ))}
          </div>
          <label>
            Duration in minutes
            <input
              type="number"
              min="1"
              max="1440"
              required
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
            />
          </label>
          {error && <p role="alert">{error}</p>}
          <button className="primary" disabled={busy}>
            Start
          </button>
        </>
      )}
    </form>
  );
}
// Small timer bar for pages other than Today and Focus. They show the full Pomodoro card.
export function FocusPanel() {
  const { data, send, busy } = usePlan();
  const { left, remaining } = useCountdown();
  const t = data?.timer;
  if (!t) return null;
  const canFinish = t.id && data.today === t.date;
  return (
    <section className="focusPanel" aria-label="Focus timer">
      <Bloom progress={1 - remaining / t.total} />
      <div className="focusName">
        <small role="status">
          {!t.remaining
            ? t.rest
              ? "Break complete"
              : "Focus session complete"
            : !t.since
              ? "Paused"
              : t.rest
                ? "Break"
                : "Focusing"}
        </small>
        <strong>{t.title}</strong>
      </div>
      <b>{formatTime(left)}</b>
      <div className="actions">
        {t.remaining > 0 ? (
          <button
            className="growButton"
            aria-label={t.since ? "Pause" : "Resume"}
            disabled={busy}
            onClick={() => send({ kind: t.since ? "pause" : "resume" })}
          >
            {t.since ? (
              <>
                <Pause />
                Pause
              </>
            ) : (
              <>
                <Play />
                Resume
              </>
            )}
          </button>
        ) : (
          <Link className="growButton" to="/focus">
            Continue
          </Link>
        )}
        {canFinish && (
          <button
            className="primary"
            disabled={busy}
            onClick={() => send({ kind: "check", id: t.id, date: t.date, done: true, finish: true })}
          >
            Mark done
          </button>
        )}
        <button className="stopButton" disabled={busy} aria-label="Stop" onClick={() => send({ kind: "stop" })}>
          <Square />
          Stop
        </button>
        <Link to="/focus" aria-label="Expand timer" className="tool">
          <Maximize2 />
        </Link>
      </div>
    </section>
  );
}
