// PasswordStrength (Idea #1): shows password strength as a glowing XP bar with RPG ranks.
//   Weak → Rookie → Warrior → Legend
// It only gives advice — the real rule (8+ characters) is checked by the form and the server.

// Give 1 point for each good thing about the password (max 5)
function scorePassword(pw: string) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++; // upper + lower case
  if (/\d/.test(pw)) score++; // a number
  if (/[^A-Za-z0-9]/.test(pw)) score++; // a symbol like ! or #
  return score;
}

// Which rank + color for each score
function rankFor(score: number) {
  if (score <= 1) return { name: "Weak", text: "text-danger", bar: "bg-danger" };
  if (score === 2) return { name: "Rookie", text: "text-muted", bar: "bg-muted" };
  if (score === 3) return { name: "Warrior", text: "text-primary", bar: "bg-primary" };
  return { name: "Legend", text: "text-accent", bar: "bg-glow" };
}

export default function PasswordStrength({ password }: { password: string }) {
  if (!password) return null; // hide until the user starts typing

  const score = scorePassword(password);
  const rank = rankFor(score);
  const percent = Math.max(10, (score / 5) * 100); // always show a sliver

  return (
    <div className="-mt-1" aria-live="polite">
      <div className="mb-1.5 flex justify-between text-xs">
        <span className="text-muted">Password power</span>
        <span className={`font-bold ${rank.text}`}>{rank.name}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
        {/* transition-all makes the bar slide smoothly as you type */}
        <div className={`h-full rounded-full transition-all duration-500 ${rank.bar}`} style={{ width: `${percent}%` }} />
      </div>
      {score < 4 && (
        <p className="mt-1.5 text-xs text-muted">Tip: use 12+ characters with upper/lower case, a number and a symbol.</p>
      )}
    </div>
  );
}
