// Brain warm-up: 60 seconds of quick mental math before a focus round.
// Not "brain training": a short burst of hard thinking that pulls your mind off the phone
// and into work mode. Questions get harder as you get them right, easier after a miss,
// so it fits a class 9 student and a college student alike. Best score stays on this device.
import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";

const SECONDS = 60;
const BEST_KEY = "warmup-best";
const MAX_LEVEL = 5;

type Question = { text: string; answer: number };

const rand = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));

// Level 1: small sums · 2: bigger sums and differences · 3: times tables
// 4: two-digit sums and differences, tables to 12 · 5: bigger products and exact division
function question(level: number): Question {
  const kind = rand(0, 1);
  switch (level) {
    case 1: {
      const a = rand(2, 12), b = rand(2, 12);
      return { text: `${a} + ${b}`, answer: a + b };
    }
    case 2: {
      const a = rand(11, 49), b = rand(3, 19);
      return kind ? { text: `${a} + ${b}`, answer: a + b } : { text: `${a} − ${b}`, answer: a - b };
    }
    case 3: {
      const a = rand(3, 9), b = rand(3, 9);
      return { text: `${a} × ${b}`, answer: a * b };
    }
    case 4: {
      if (kind) {
        const a = rand(6, 12), b = rand(6, 12);
        return { text: `${a} × ${b}`, answer: a * b };
      }
      const a = rand(34, 99), b = rand(15, 33);
      return rand(0, 1) ? { text: `${a} + ${b}`, answer: a + b } : { text: `${a} − ${b}`, answer: a - b };
    }
    default: {
      if (kind) {
        const a = rand(11, 19), b = rand(3, 9);
        return { text: `${a} × ${b}`, answer: a * b };
      }
      const b = rand(3, 12), answer = rand(4, 15);
      return { text: `${b * answer} ÷ ${b}`, answer };
    }
  }
}

const readBest = () => Number(localStorage.getItem(BEST_KEY)) || 0;

export default function BrainWarmup({ minutes, onStart }: { minutes: number; onStart: () => void }) {
  const [phase, setPhase] = useState<"ready" | "playing" | "over">("ready");
  const [level, setLevel] = useState(1);
  const [streak, setStreak] = useState(0); // right answers in a row, to level up
  const [q, setQ] = useState<Question>(() => question(1));
  const [value, setValue] = useState("");
  const [right, setRight] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [flash, setFlash] = useState<"right" | "wrong">();
  const [endsAt, setEndsAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [best, setBest] = useState(readBest);
  const [newBest, setNewBest] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const left = Math.max(0, Math.ceil((endsAt - now) / 1000));

  // Clock
  useEffect(() => {
    if (phase !== "playing") return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [phase]);

  // Time's up
  useEffect(() => {
    if (phase === "playing" && left === 0) {
      setPhase("over");
      if (right > best) {
        localStorage.setItem(BEST_KEY, String(right));
        setBest(right);
        setNewBest(true);
      }
    }
  }, [phase, left, right, best]);

  useEffect(() => {
    if (phase === "playing") input.current?.focus();
  }, [phase, q]);

  function begin() {
    setLevel(1);
    setStreak(0);
    setQ(question(1));
    setValue("");
    setRight(0);
    setWrong(0);
    setNewBest(false);
    setEndsAt(Date.now() + SECONDS * 1000);
    setNow(Date.now());
    setPhase("playing");
  }

  function next(correct: boolean) {
    setFlash(correct ? "right" : "wrong");
    setTimeout(() => setFlash(undefined), 250);
    let lv = level;
    if (correct) {
      setRight((n) => n + 1);
      const s = streak + 1;
      if (s >= 3 && lv < MAX_LEVEL) {
        lv++;
        setStreak(0);
      } else setStreak(s);
    } else {
      setWrong((n) => n + 1);
      setStreak(0);
      lv = Math.max(1, lv - 1);
    }
    setLevel(lv);
    let n = question(lv);
    while (n.text === q.text) n = question(lv); // never the same question twice in a row
    setQ(n);
    setValue("");
  }

  // The right answer moves on by itself. Enter on a wrong answer counts it as a miss.
  function type(v: string) {
    const clean = v.replace(/[^0-9]/g, "").slice(0, 4);
    setValue(clean);
    if (clean && Number(clean) === q.answer) next(true);
  }

  if (phase === "ready") {
    return (
      <div className="warmup">
        <small className="wuKicker">Brain warm-up · 60 seconds</small>
        <h2>Wake your brain up first</h2>
        <p className="wuText">
          Quick sums, as fast as you can. They get harder as you go. A minute of sharp thinking gets your mind off
          the phone and ready to work.
        </p>
        {best > 0 && <p className="wuBest">Your best: {best}</p>}
        <button className="growButton big" onClick={begin}>
          <Play />
          Start warm-up
        </button>
      </div>
    );
  }

  if (phase === "over") {
    return (
      <div className="warmup">
        <small className="wuKicker">Time's up</small>
        <b className="wuScore">{right}</b>
        <p className="wuText">
          {right === 1 ? "correct answer" : "correct answers"}
          {wrong > 0 && ` · ${wrong} missed`}
        </p>
        <p className="wuBest">{newBest ? "🎉 New best score!" : `Your best: ${best}`}</p>
        <p className="wuText">Your brain is warm. Now use it.</p>
        <button className="growButton big" onClick={onStart}>
          <Play />
          Start {minutes} min focus
        </button>
        <button className="plainLink" onClick={begin}>
          Play again
        </button>
      </div>
    );
  }

  return (
    <div className="warmup">
      <div className="wuBar" aria-hidden>
        <i style={{ width: `${(left / SECONDS) * 100}%` }} />
      </div>
      <div className="wuTop">
        <span>⏱ {left}s</span>
        <span>Level {level}</span>
        <span>✓ {right}</span>
      </div>
      <p className={"wuQuestion " + (flash ?? "")} aria-live="polite">
        {q.text} = ?
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (value) next(Number(value) === q.answer);
        }}
      >
        <input
          ref={input}
          className="wuInput"
          inputMode="numeric"
          autoComplete="off"
          aria-label={`Answer to ${q.text}`}
          value={value}
          onChange={(e) => type(e.target.value)}
        />
      </form>
      <p className="wuHint">Type the answer. A right answer moves on by itself.</p>
    </div>
  );
}
