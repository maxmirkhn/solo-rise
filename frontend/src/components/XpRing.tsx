// XpRing: a circular progress ring drawn around something (usually the avatar).
// The ring fills with the blue→violet glow as XP grows toward the next level.
//
// Usage: <XpRing percent={72} size={96} color="#4f7cff"><Avatar ... /></XpRing>
import { useId, type ReactNode } from "react";

type Props = {
  percent: number; // 0–100
  size?: number; // outer size in px
  stroke?: number; // ring thickness in px
  color?: string; // optional glow color (e.g. the rank color)
  children: ReactNode;
};

export default function XpRing({ percent, size = 96, stroke = 5, color, children }: Props) {
  const id = useId(); // unique id for the SVG gradient (there can be several rings on a page)
  const r = (size - stroke) / 2; // radius of the circle line
  const circumference = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, percent));
  // strokeDashoffset hides part of the circle line → the rest is the "filled" part
  const offset = circumference * (1 - clamped / 100);

  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="absolute inset-0 -rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#4f7cff" />
            <stop offset="1" stopColor="#8b5cf6" />
          </linearGradient>
        </defs>
        {/* Background track */}
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-surface-2)" strokeWidth={stroke} />
        {/* Filled part (animates smoothly when percent changes) */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.8s ease-out", filter: `drop-shadow(0 0 6px ${color ?? "#6d6cfb"}99)` }}
        />
      </svg>
      {children}
    </div>
  );
}
