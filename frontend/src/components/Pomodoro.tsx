// Pomodoro: the "do this now" card on Today and Focus.
// One task at a time: 15 minutes of work → a short break → the same task again.
// Every 4th break is longer. "I'm stuck" helps when work feels hard, boring or distracting.
import { useState } from "react";
import { Link } from "react-router-dom";
import { Brain, CircleHelp, Coffee, Moon, Pause, Play, Square } from "lucide-react";
import { shift, usePlan, type Task } from "../context/Planner";
import { DURATIONS, LONG_BREAK, ROUNDS, formatTime, useCountdown } from "../lib/pomodoro";
import { Bloom } from "./Bloom";
import { Modal } from "./Modal";
import StuckHelp from "./StuckHelp";
import BrainWarmup from "./BrainWarmup";
import ShareProgress from "./ShareProgress";

// `free`: on the Focus page, finishing today's tasks doesn't end focusing.
// It offers an open round (no task) instead of "Done for today".
// `calm`: on the Focus page, opens phone-down mode while a round runs (see PhoneDown.tsx).
export default function Pomodoro({ free = false, calm }: { free?: boolean; calm?: () => void }) {
  const { data, send, busy } = usePlan();
  const { left, remaining } = useCountdown();
  const [picked, setPicked] = useState<string>(); // task chosen with "Change task or time"
  const [minutes, setMinutes] = useState(DURATIONS.focus / 60);
  const [popup, setPopup] = useState<"change" | "stuck" | "warmup">();
  const [custom, setCustom] = useState(""); // own length typed in "Change time"
  if (!data) return null;

  const t = data.timer;
  const today = data.week.find((d) => d.date === data.today);
  // Unfinished tasks, hardest (most points) first: attack the hardest thing first
  const open = (today?.tasks ?? []).filter((x) => !x.done).sort((a, b) => b.points - a.points);
  const next: Task | undefined = open.find((x) => x.id === (t?.id ?? picked)) ?? open[0];

  const finished = data.sessions % ROUNDS; // rounds finished in this set of 4
  const setDone = data.sessions > 0 && finished === 0;
  const breakSeconds = setDone ? LONG_BREAK : DURATIONS.break;
  const startRound = (seconds: number) => send({ kind: "start", id: next?.id, seconds, rest: false });
  const startBreak = () => send({ kind: "start", id: next?.id, seconds: breakSeconds, rest: true });
  // Repeat the length of the last round. After a break, use the chosen length.
  const roundSeconds = t && !t.rest ? t.total / 1000 : minutes * 60;

  const presets = [15, 30, 55];
  // One row: three presets and a box for your own time (1–180 minutes)
  const lengths = (
    <div className="choices timeChoices" role="group" aria-label="How long?">
      {presets.map((n) => (
        <button
          key={n}
          type="button"
          aria-pressed={!custom && minutes === n}
          onClick={() => {
            setMinutes(n);
            setCustom("");
          }}
        >
          {n} min
        </button>
      ))}
      <input
        type="number"
        inputMode="numeric"
        min={1}
        max={180}
        placeholder="Custom"
        aria-label="Your own time in minutes, 1 to 180"
        className={custom ? "picked" : ""}
        value={custom}
        onChange={(e) => {
          setCustom(e.target.value);
          const n = Math.round(Number(e.target.value));
          if (n >= 1 && n <= 180) setMinutes(n);
        }}
      />
    </div>
  );
  // Focus page: a 60-second brain warm-up, then the round starts
  const warmup = free && (
    <>
      <button className="plainLink warmupLink" onClick={() => setPopup("warmup")}>
        <Brain /> Warm up first · 60 sec
      </button>
      {popup === "warmup" && (
        <Modal title="Brain warm-up" close={() => setPopup(undefined)}>
          <BrainWarmup
            minutes={minutes}
            onStart={() => {
              setPopup(undefined);
              startRound(minutes * 60);
            }}
          />
        </Modal>
      )}
    </>
  );
  // The Focus page uses a compact card so it fits on one screen
  const pomo = "pomo" + (free ? " pomoCompact" : "");

  /* ---------- No timer: show one task and one button ---------- */
  if (!t) {
    if (!next && free) {
      const allDone = !!today?.total && !today.rest;
      return (
        <section className={pomo} aria-label="Focus">
          <small>{allDone ? "✓ Today’s tasks are done" : "Pomodoro"}</small>
          <b className="clock">{formatTime(minutes * 60)}</b>
          <h2>{allDone ? "Keep going?" : "Start a focus round"}</h2>
          <p>Work until the timer ends, then take a 5-minute break.</p>
          {lengths}
          <button className="growButton big" disabled={busy} onClick={() => startRound(minutes * 60)}>
            <Play />
            Start {minutes} min
          </button>
          {warmup}
        </section>
      );
    }
    if (!next) {
      if (!today?.total || today.rest) return null;
      return (
        <section className={pomo} aria-label="Focus">
          <small>All done</small>
          <h2>Done for today. Close the laptop.</h2>
          <p>You kept your promise to yourself. Rest well and come back tomorrow: your plan is ready.</p>
          {/* Done is the right moment to look ahead: opens the planner on tomorrow */}
          <Link className="growButton" to={"/planner?date=" + shift(data.today, 1)}>
            Plan tomorrow →
          </Link>
        </section>
      );
    }
    return (
      <section className={pomo} aria-label="Focus">
        <small>{next.points ? "Hardest first. Start here." : "Optional bonus"}</small>
        <Bloom progress={1} still />
        <b className="clock">{formatTime(minutes * 60)}</b>
        <h2>{next.title}</h2>
        <p>{next.points ? next.points + " points · " : ""}Phone in another room</p>
        {free && lengths}
        <button className="growButton big" disabled={busy} onClick={() => startRound(minutes * 60)}>
          <Play />
          Just {minutes} minutes
        </button>
        {warmup}
        <button className="plainLink" onClick={() => setPopup("change")}>
          {free ? "Change task" : "Change task or time"}
        </button>
        {popup === "change" && (
          <Modal title={free ? "Change task" : "Change task or time"} close={() => setPopup(undefined)}>
            <div className="stack">
              <h2>Pick one task</h2>
              <div>
                {open.map((x) => (
                  <button
                    key={x.id}
                    className="menuitem pick"
                    aria-pressed={x.id === next.id}
                    onClick={() => setPicked(x.id)}
                  >
                    {x.title}
                  </button>
                ))}
              </div>
              {!free && (
                <>
                  <h2>How long?</h2>
                  {lengths}
                </>
              )}
              <button className="primary" onClick={() => setPopup(undefined)}>
                Done
              </button>
            </div>
          </Modal>
        )}
      </section>
    );
  }

  /* ---------- A round or a break is running, paused or finished ---------- */
  const over = !t.remaining;
  const canFinish = !!t.id && t.id === next?.id && t.date === data.today;
  const stop = (
    <button className="stopButton" disabled={busy} onClick={() => send({ kind: "stop" })}>
      <Square />
      {over ? "Finish for now" : "Stop"}
    </button>
  );
  const pause = (
    <button className="growButton" disabled={busy} onClick={() => send({ kind: t.since ? "pause" : "resume" })}>
      {t.since ? <Pause /> : <Play />}
      {t.since ? "Pause" : "Resume"}
    </button>
  );
  const markDone = canFinish && (
    <button
      className="primary"
      disabled={busy}
      onClick={() => send({ kind: "check", id: t.id, date: t.date, done: true, finish: true })}
    >
      Mark done
    </button>
  );
  const status = over
    ? t.rest
      ? "Break is over"
      : "Round complete"
    : !t.since
      ? "Paused"
      : t.rest
        ? "Break"
        : "Round " + (finished + 1) + " of " + ROUNDS;

  return (
    <section className={pomo + (t.rest ? " resting" : "")} aria-label="Focus">
      <small role="status">{status}</small>
      <Bloom progress={1 - remaining / t.total} />
      {!over && <b className="clock">{formatTime(left)}</b>}
      <h2>{t.rest ? (over ? (next?.title ?? "Ready for another round?") : "Rest your mind") : t.title}</h2>
      {t.rest ? (
        <p>
          {over ? "You don’t have to feel ready. Just start." : "Stand up, drink water, look far away. Skip the phone."}
        </p>
      ) : over ? (
        <p>
          {today?.active && (!data.comeback || data.comeback.done)
            ? "You showed up. That’s the win. Your streak is safe today."
            : "You showed up. That’s the win. Take your break."}
        </p>
      ) : (
        t.step && <p className="step">Right now: {t.step}</p>
      )}
      <div className="rounds" role="img" aria-label={data.sessions + " rounds finished today"}>
        {Array.from({ length: ROUNDS }, (_, i) => (
          <i key={i} className={i < finished || (setDone && (over || t.rest)) ? "full" : ""} />
        ))}
      </div>
      <div className="actions">
        {over && !t.rest && (
          <>
            <button className="growButton" disabled={busy} onClick={startBreak}>
              <Coffee />
              Take a {breakSeconds / 60}-minute break
            </button>
            {markDone}
            <button className="primary" disabled={busy} onClick={() => startRound(roundSeconds)}>
              Skip break
            </button>
          </>
        )}
        {over && t.rest && (
          <button className="growButton" disabled={busy} onClick={() => startRound(roundSeconds)}>
            <Play />
            Start next round
          </button>
        )}
        {!over && pause}
        {!over && t.rest && (
          <button className="primary" disabled={busy} onClick={() => startRound(roundSeconds)}>
            Skip break
          </button>
        )}
        {!over && !t.rest && (
          <>
            {calm && (
              <button className="primary" onClick={calm}>
                <Moon />
                Phone-down mode
              </button>
            )}
            <button className="primary" onClick={() => setPopup("stuck")}>
              <CircleHelp />
              Feels hard? Make it smaller.
            </button>
            {markDone}
          </>
        )}
        {stop}
      </div>
      {/* A finished round is a good moment to share */}
      {over && !t.rest && <ShareProgress variant="link" />}
      {popup === "stuck" && !t.rest && <StuckHelp title={t.title} left={left} close={() => setPopup(undefined)} />}
    </section>
  );
}
