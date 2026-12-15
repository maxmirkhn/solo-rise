import { Bloom } from "./Bloom";
import { Modal } from "./Modal";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Pause, Play, Square, Maximize2 } from "lucide-react";

import { usePlan, type Task } from "../context/Planner";
import { formatTime, DURATIONS } from "../lib/pomodoro";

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
                    setMinutes(i ? "5" : "25");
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
export function FocusPanel({ expanded = false, idle = false }: { expanded?: boolean; idle?: boolean }) {
  const { data, send, busy } = usePlan();
  const t = data?.timer;
  const [choose, setChoose] = useState(false);
  const next = data?.week
    .find((d) => d.date === data.today)
    ?.tasks.filter((t) => !t.done)
    .sort((a, b) => b.points - a.points)[0];
  const [, tick] = useState(0);
  useEffect(() => {
    if (!t?.since) return;
    const id = setInterval(() => tick((x) => x + 1), 500);
    return () => clearInterval(id);
  }, [t?.since]);
  const remaining = t ? Math.max(0, t.remaining - (t.since ? Date.now() + data!.offset - t.since : 0)) : 0;
  const left = Math.ceil(remaining / 1000);
  useEffect(() => {
    if (!t?.since) return;
    const old = document.title;
    document.title = formatTime(left) + " · " + t.title;
    return () => {
      document.title = old;
    };
  }, [left, t]);
  if (!data) return null;
  if (!t) {
    if (!idle || !next) return null;
    return (
      <section className="focusPanel ready" aria-label="Next task">
        <Bloom progress={0} />
        <div className="focusName">
          <small>{next.points ? "Up next" : "Optional bonus"}</small>
          <strong>{next.title}</strong>
        </div>
        <button className="growButton" onClick={() => setChoose(true)}>
          <Play />
          Start focus
        </button>
        {choose && (
          <Modal title="Start focus" close={() => setChoose(false)}>
            <StartFocus task={next} close={() => setChoose(false)} />
          </Modal>
        )}
      </section>
    );
  }
  const canFinish = t.id && data.today === t.date;
  return (
    <section className={"focusPanel " + (expanded ? "expanded" : "")} aria-label="Focus timer">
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
          <button
            className="growButton"
            disabled={busy}
            onClick={() =>
              send({ kind: "start", id: canFinish ? t.id : undefined, seconds: t.total / 1000, rest: t.rest })
            }
          >
            {t.rest ? "Repeat break" : "Continue studying"}
          </button>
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
        {!expanded && (
          <Link to="/focus" aria-label="Expand timer" className="tool">
            <Maximize2 />
          </Link>
        )}
      </div>
    </section>
  );
}
