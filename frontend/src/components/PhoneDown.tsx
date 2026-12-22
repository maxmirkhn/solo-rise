// Phone-down mode: while a focus round runs on the Focus page, the screen turns into a calm,
// dark view with just the timer and the task. It keeps the screen awake, and if you leave the
// tab or app, it tells you when you come back, so drifting away gets noticed.
import { useEffect, useState } from "react";
import { Maximize2, Minimize2, Pause, Play, Square, X } from "lucide-react";
import { usePlan } from "../context/Planner";
import { formatTime, useCountdown } from "../lib/pomodoro";

type WakeLock = { release: () => Promise<void> };

export default function PhoneDown({ exit }: { exit: () => void }) {
  const { data, send, busy } = usePlan();
  const { left, remaining } = useCountdown();
  const t = data?.timer;
  const [leftAt, setLeftAt] = useState<number>(); // when you switched away
  const [back, setBack] = useState<string>(); // message shown when you return
  const [away, setAway] = useState(0); // times you left this round
  const [full, setFull] = useState(!!document.fullscreenElement);

  // Keep the screen on while the round runs (where the browser allows it)
  useEffect(() => {
    if (!t?.since) return;
    let lock: WakeLock | undefined;
    const nav = navigator as Navigator & { wakeLock?: { request: (type: "screen") => Promise<WakeLock> } };
    const grab = () =>
      nav.wakeLock
        ?.request("screen")
        .then((l) => (lock = l))
        .catch(() => {});
    grab();
    const again = () => document.visibilityState === "visible" && grab();
    document.addEventListener("visibilitychange", again);
    return () => {
      document.removeEventListener("visibilitychange", again);
      lock?.release().catch(() => {});
    };
  }, [t?.since]);

  // Notice when you leave and come back
  useEffect(() => {
    const onChange = () => {
      if (!t?.since) return;
      if (document.visibilityState === "hidden") {
        setLeftAt(Date.now());
      } else if (leftAt) {
        const mins = Math.round((Date.now() - leftAt) / 60000);
        setAway((n) => n + 1);
        setBack(
          mins >= 1
            ? `You were away for ${mins} min. The clock kept running. Phone down, back in.`
            : "You left for a moment. Phone down, back in.",
        );
        setLeftAt(undefined);
      }
    };
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, [t?.since, leftAt]);

  useEffect(() => {
    const onFull = () => setFull(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFull);
    return () => document.removeEventListener("fullscreenchange", onFull);
  }, []);

  // Leaving phone-down mode also leaves full screen
  const leave = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    exit();
  };

  if (!t) return null;
  const progress = 1 - remaining / t.total;
  const R = 120;
  const C = 2 * Math.PI * R;

  return (
    <div className="phoneDown" role="dialog" aria-label="Phone-down focus mode">
      <div className="pdTools">
        {document.fullscreenEnabled && (
          <button
            className="pdIcon"
            aria-label={full ? "Leave full screen" : "Full screen"}
            onClick={() =>
              (full ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {})
            }
          >
            {full ? <Minimize2 /> : <Maximize2 />}
          </button>
        )}
        <button className="pdIcon" aria-label="Leave phone-down mode" onClick={leave}>
          <X />
        </button>
      </div>

      <p className="pdKicker">{t.since ? "Phone down. Mind in." : "Paused"}</p>

      <div className="pdRing">
        <svg viewBox="0 0 260 260" aria-hidden>
          <circle cx="130" cy="130" r={R} className="pdTrack" />
          <circle
            cx="130"
            cy="130"
            r={R}
            className="pdFill"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - progress)}
          />
        </svg>
        <b className="pdClock" role="timer">
          {formatTime(left)}
        </b>
      </div>

      <h2 className="pdTitle">{t.title}</h2>
      {t.step && <p className="pdStep">Right now: {t.step}</p>}

      {back ? (
        <p className="pdBack" role="status">
          {back}
          <button className="pdIcon small" aria-label="Dismiss" onClick={() => setBack(undefined)}>
            <X />
          </button>
        </p>
      ) : (
        <p className="pdNote">{away === 0 ? "Stay with it. Nothing else matters for now." : `Left ${away}× this round. Stay this time.`}</p>
      )}

      <div className="pdActions">
        <button disabled={busy} onClick={() => send({ kind: t.since ? "pause" : "resume" })}>
          {t.since ? <Pause /> : <Play />}
          {t.since ? "Pause" : "Resume"}
        </button>
        <button disabled={busy} onClick={() => send({ kind: "stop" })}>
          <Square />
          Stop
        </button>
      </div>
    </div>
  );
}
