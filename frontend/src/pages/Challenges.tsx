// Challenges: three poster-style cards, each about one problem most students have.
// Open one: the truth in two lines, one small rule, three steps, a quote, and a pledge to tick.
// Ticks are kept on this device and grow a day streak, a reason to come back tomorrow.
// No plans, no XP. Card text lives in lib/challengeCards.ts.
import { useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Flame } from "lucide-react";
import AppShell from "../components/AppShell";
import { Modal } from "../components/Modal";
import { CHALLENGE_CARDS, type ChallengeCard } from "../lib/challengeCards";

/* ---------- Ticks: the dates you followed each card, on this device ---------- */
const day = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toLocaleDateString("en-CA"); // YYYY-MM-DD, local time
};
const storeKey = (key: string) => "challenge-days:" + key;
const readDays = (key: string): string[] => {
  try {
    return JSON.parse(localStorage.getItem(storeKey(key)) ?? "[]");
  } catch {
    return [];
  }
};
// Days in a row, counting back from today (or from yesterday if today isn't ticked yet)
const streakOf = (days: string[]) => {
  const set = new Set(days);
  let n = 0;
  for (let i = set.has(day()) ? 0 : -1; set.has(day(i)); i--) n++;
  return n;
};

function useTicks() {
  const read = () => Object.fromEntries(CHALLENGE_CARDS.map((c) => [c.key, readDays(c.key)]));
  const [days, setDays] = useState<Record<string, string[]>>(read);
  const toggle = (key: string) => {
    const list = readDays(key);
    const next = list.includes(day()) ? list.filter((d) => d !== day()) : [...list, day()].slice(-90);
    localStorage.setItem(storeKey(key), JSON.stringify(next));
    setDays(read());
  };
  return {
    done: (key: string) => days[key]?.includes(day()) ?? false,
    streak: (key: string) => streakOf(days[key] ?? []),
    toggle,
  };
}

export default function Challenges() {
  const [open, setOpen] = useState<ChallengeCard>();
  const ticks = useTicks();
  return (
    <AppShell>
      <h1>Challenges</h1>
      <p className="sub">Pick the one that sounds like you. It takes one minute to read.</p>

      <div className="chGrid">
        {CHALLENGE_CARDS.map((c, i) => {
          const streak = ticks.streak(c.key);
          return (
            <button
              key={c.key}
              className="chPoster"
              style={{ "--bg": c.gradient } as CSSProperties}
              onClick={() => setOpen(c)}
            >
              <span className="chMark" aria-hidden>
                {c.emoji}
              </span>
              <small>Challenge 0{i + 1}</small>
              <strong>{c.hook}</strong>
              <span className="chLine">{c.teaser}</span>
              <span className="chFoot">
                {streak > 0 ? (
                  <span className="chStreak">
                    <Flame /> {streak} {streak === 1 ? "day" : "days"}
                  </span>
                ) : (
                  <span>1 min read</span>
                )}
                <span className="chGo" aria-hidden>
                  <ArrowRight />
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {open && (
        <Modal title={open.hook} close={() => setOpen(undefined)}>
          <FullCard
            card={open}
            done={ticks.done(open.key)}
            streak={ticks.streak(open.key)}
            toggle={() => ticks.toggle(open.key)}
          />
        </Modal>
      )}
    </AppShell>
  );
}

function FullCard({ card, done, streak, toggle }: { card: ChallengeCard; done: boolean; streak: number; toggle: () => void }) {
  // A different "when it's hard" line each time the card opens
  const [stuck] = useState(() => card.stuck[Math.floor(Math.random() * card.stuck.length)]);
  return (
    <article className="pc" style={{ "--accent": card.color, "--bg": card.gradient } as CSSProperties}>
      <header>
        <span className="chMark" aria-hidden>
          {card.emoji}
        </span>
        <h2>{card.hook}</h2>
      </header>

      <div className="pcBody">
        <p className="pcTruth">{card.truth}</p>

        <div className="pcRule">
          <small>Your rule</small>
          <p>{card.rule}</p>
        </div>

        <ol className="pcSteps">
          {card.steps.map((s, i) => (
            <li key={s}>
              <span>{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>

        <blockquote>
          {card.quote.text}
          <cite>{card.quote.by}</cite>
        </blockquote>

        <p className="pcStuck">
          <small>When it feels hard</small>
          {stuck}
        </p>

        <button className={"pcPledge" + (done ? " done" : "")} aria-pressed={done} onClick={toggle}>
          <Check />
          {done ? card.done : card.pledge}
        </button>
        <p className="pcAfter">
          {done
            ? streak > 1
              ? `🔥 ${streak} days in a row. Come back tomorrow to keep it alive.`
              : "Day one done. Come back tomorrow and make it two."
            : streak > 0
              ? `🔥 ${streak} ${streak === 1 ? "day" : "days"} in a row. Don't break it today.`
              : "Tick it when you've done it. Small wins add up."}
        </p>
        {card.key === "focus" && !done && (
          <Link className="pcLink" to="/focus">
            Start 25 minutes now →
          </Link>
        )}
      </div>
    </article>
  );
}
