// ResetCountdown: "Quests reset in 05:12:09" — counts down to the user's local midnight.
// Updates once per second (very cheap). Used on the landing demo and the quest board.
import { useEffect, useState } from "react";

// Seconds left until the next local midnight
function secondsToMidnight() {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  return Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000));
}

const two = (n: number) => String(n).padStart(2, "0");

export default function ResetCountdown({ className = "" }: { className?: string }) {
  const [left, setLeft] = useState(secondsToMidnight);

  useEffect(() => {
    const timer = setInterval(() => setLeft(secondsToMidnight()), 1000);
    return () => clearInterval(timer); // stop when the component goes away
  }, []);

  const h = Math.floor(left / 3600);
  const m = Math.floor((left % 3600) / 60);
  const s = left % 60;

  return (
    <span className={`font-mono tabular-nums ${className}`} aria-label={`Quests reset in ${h} hours ${m} minutes`}>
      {two(h)}:{two(m)}:{two(s)}
    </span>
  );
}
