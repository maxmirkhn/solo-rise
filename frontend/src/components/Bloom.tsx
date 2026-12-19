// The same elapsed fraction drives the arc, stem height and opening petals.
// No separate animation clock, so pausing freezes the drawing too.
// still: the resting flower before a round (no progress arc)
export function Bloom({
  progress,
  still,
}: {
  progress: number;
  still?: boolean;
}) {
  const open = Math.min(1, Math.max(0, progress));
  const y = 44 - 9 * open;
  return (
    <svg
      className="bloom"
      viewBox="0 0 88 88"
      aria-hidden="true"
      data-progress={open.toFixed(4)}
    >
      <circle
        cx="44"
        cy="44"
        r="41"
        fill="#f9fbf5"
        stroke="#ccdcd1"
        strokeWidth="2.5"
      />
      {!still && (
        <circle
          cx="44"
          cy="44"
          r="41"
          pathLength="100"
          fill="none"
          stroke="#408061"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="100"
          strokeDashoffset={100 - 100 * open}
          transform="rotate(-90 44 44)"
        />
      )}
      <path
        d={"M43 72 Q48 57 44 " + y}
        stroke="#3f7654"
        strokeWidth="2.6"
        strokeLinecap="round"
        fill="none"
      />
      <path fill="#639b73" d="M45 65Q27 65 23 47Q42 47 45 65" />
      <path fill="#8db583" d="M45 59Q45 44 65 44Q61 58 45 59" />
      <path
        d="M44 64L30 53M46 58L58 49"
        fill="none"
        stroke="#346e4c"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <g transform={"translate(44 " + y + ")"}>
        {[-1, 1].map((k) => (
          <path
            key={k}
            transform={"scale(" + k + " 1)"}
            fill="#477b55"
            d="M0 4Q-10 2 -13 -9L0 -3Z"
          />
        ))}
        {[0, -1, 1, -2, 2, -3, 3].map((k, i) => (
          <g
            key={k}
            transform={
              "rotate(" +
              k * (6 + 44 * open) +
              ") scale(" +
              (0.8 + 0.2 * open) +
              ")"
            }
          >
            <path
              d="M0 1C-12 -5 -9 -19 0 -24C9 -19 12 -5 0 1Z"
              stroke="#b8541a"
              strokeWidth="1.2"
              fill={
                [
                  "#e8772e",
                  "#f0934f",
                  "#f4a466",
                  "#e06a22",
                  "#ec8640",
                  "#f29a59",
                  "#ee8d48",
                ][i]
              }
            />
            <path
              d="M0 -1Q-2 -6 0 -14"
              fill="none"
              stroke="#c45f20"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </g>
        ))}
        <circle
          r={7 * open}
          fill="#f7c459"
          stroke="#b7762c"
          strokeWidth={open * 1.5}
        />
      </g>
    </svg>
  );
}
