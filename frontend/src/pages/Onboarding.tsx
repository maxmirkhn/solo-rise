// Onboarding: "Create your hero" in 3 steps, shown once after signup.
//   Step 1: display name   Step 2: username (live availability check + 🎲 roll)   Step 3: avatar
// When finished, saveProfile() marks the profile as onboarded and the route guard
// moves the user to /dashboard, where the "hero awakens" intro plays.
import { useEffect, useState, type FormEvent } from "react";
import Avatar from "../components/Avatar";
import Button from "../components/Button";
import Card from "../components/Card";
import Icon from "../components/Icon";
import Input from "../components/Input";
import Logo from "../components/Logo";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { AVATARS, randomUsername } from "../lib/game";

// Same rule as the backend: 3–20 chars, a-z 0-9 _
const USERNAME_RULE = /^[a-z0-9_]{3,20}$/;

type UsernameStatus = "idle" | "invalid" | "checking" | "available" | "taken" | "error";

const STEPS = [
  { title: "What should we call you, hero?", subtitle: "This is the name on your Player Card." },
  { title: "Claim your username", subtitle: "Your unique handle. Friends will find you by it later." },
  { title: "Choose your class", subtitle: "Pick the hero that feels like you. Just for looks — every class can do every quest." },
];

export default function Onboarding() {
  const { saveProfile, logout } = useAuth();

  const [step, setStep] = useState(0); // 0, 1 or 2
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [status, setStatus] = useState<UsernameStatus>("idle");
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState(false);

  /* ---------- Live username check ----------
     Runs every time `username` changes. Waits 400ms after the last keystroke
     ("debounce") so we don't ask the server on every single letter. */
  useEffect(() => {
    const u = username.trim();
    if (!u) return setStatus("idle");
    if (!USERNAME_RULE.test(u)) return setStatus("invalid");

    setStatus("checking");
    let cancelled = false; // ignore old answers if the user kept typing
    const timer = setTimeout(async () => {
      try {
        const data = await api<{ available: boolean }>(`/profile/username-available?u=${encodeURIComponent(u)}`);
        if (!cancelled) setStatus(data.available ? "available" : "taken");
      } catch {
        if (!cancelled) setStatus("error");
      }
    }, 400);

    // Cleanup: runs before the next check (or when leaving the page)
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [username]);

  // Can the user press "Continue" on the current step?
  const nameOk = displayName.trim().length >= 2 && displayName.trim().length <= 30;
  const canContinue = [nameOk, status === "available", avatar !== null][step];

  async function handleSubmit(e: FormEvent) {
    e.preventDefault(); // Enter key / button → next step (or finish)
    if (!canContinue) return;
    if (step < 2) {
      setStep(step + 1);
      return;
    }

    // Last step → save everything
    setBusy(true);
    setServerError("");
    try {
      await saveProfile({ displayName: displayName.trim(), username: username.trim(), avatar: avatar! });
      // Success: route guard redirects to /dashboard automatically
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong.";
      setServerError(message);
      // Someone grabbed the username meanwhile → send the user back to that step
      if (message.toLowerCase().includes("username")) {
        setStep(1);
        setStatus("taken");
      }
      setBusy(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center overflow-hidden px-4 pt-[calc(2rem+var(--safe-top))] pb-[calc(2rem+var(--safe-bottom))]">
      {/* Background glows */}
      <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-[90%] rounded-full bg-primary/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/2 h-96 w-96 translate-x-[10%] rounded-full bg-accent/15 blur-3xl" />

      {/* Header: logo + log out (in case it's the wrong account) */}
      <div className="relative flex w-full max-w-lg items-center justify-between">
        <Logo />
        <Button variant="ghost" size="sm" onClick={logout}>Log out</Button>
      </div>

      {/* Progress bar: 1/3 → 2/3 → 3/3 */}
      <div className="relative mt-10 w-full max-w-lg">
        <div className="mb-2 flex justify-between text-xs font-semibold uppercase tracking-widest">
          <span className="text-primary">Create your hero</span>
          <span className="text-muted">Step {step + 1} of 3</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
          <div className="h-full rounded-full bg-glow transition-all duration-500" style={{ width: `${((step + 1) / 3) * 100}%` }} />
        </div>
      </div>

      <Card className="relative mt-6 w-full max-w-lg p-6 shadow-glow sm:p-8">
        {/* key={step} replays the fade-up animation on every step */}
        <div key={step} className="animate-fade-up">
          <h1 className="text-2xl font-extrabold tracking-tight">{STEPS[step].title}</h1>
          <p className="mt-1 text-sm text-muted">{STEPS[step].subtitle}</p>

          {serverError && (
            <div role="alert" className="mt-6 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-6">
            {/* ---------- Step 1: name ---------- */}
            {step === 0 && (
              <Input
                label="Display name"
                placeholder="e.g. Arin"
                value={displayName}
                maxLength={30}
                autoFocus
                onChange={(e) => setDisplayName(e.target.value)}
              />
            )}

            {/* ---------- Step 2: username ---------- */}
            {step === 1 && (
              <div className="flex flex-col gap-2">
                <Input
                  label="Username"
                  placeholder="e.g. arin_rises"
                  value={username}
                  maxLength={20}
                  autoFocus
                  autoCapitalize="none"
                  autoComplete="off"
                  spellCheck={false}
                  onChange={(e) => setUsername(e.target.value.toLowerCase())}
                  right={
                    // Idea #2: roll a random username
                    <button
                      type="button"
                      onClick={() => setUsername(randomUsername())}
                      className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-muted hover:bg-surface-2 hover:text-text cursor-pointer"
                      aria-label="Suggest a random username"
                      title="Roll a random username"
                    >
                      <Icon name="dice" className="h-4 w-4" /> Roll
                    </button>
                  }
                />
                <UsernameHint status={status} username={username.trim()} />
              </div>
            )}

            {/* ---------- Step 3: avatar ---------- */}
            {step === 2 && (
              <div>
                {/* Live preview of the hero */}
                <div className="mb-5 flex items-center gap-4 rounded-2xl bg-surface-2/60 p-4">
                  <Avatar id={avatar} size="md" className={avatar ? "" : "opacity-30 grayscale"} />
                  <div>
                    <p className="font-bold">{displayName.trim()}</p>
                    <p className="text-sm text-muted">@{username.trim()}</p>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-3" role="radiogroup" aria-label="Avatar">
                  {AVATARS.map((a) => {
                    const selected = avatar === a.id;
                    return (
                      <button
                        key={a.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setAvatar(a.id)}
                        className={
                          "flex flex-col items-center gap-1.5 rounded-2xl border p-2 transition-all duration-200 cursor-pointer " +
                          (selected
                            ? "border-primary bg-primary/10 shadow-glow"
                            : "border-transparent hover:border-border hover:bg-surface-2")
                        }
                      >
                        <Avatar id={a.id} size="md" className={selected ? "scale-105 transition-transform" : "transition-transform"} />
                        <span className={`text-xs font-medium ${selected ? "text-text" : "text-muted"}`}>{a.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ---------- Buttons ---------- */}
            <div className="flex gap-3">
              {step > 0 && (
                <Button variant="secondary" size="lg" onClick={() => setStep(step - 1)} disabled={busy}>
                  Back
                </Button>
              )}
              <Button type="submit" size="lg" className="flex-1" disabled={!canContinue || busy}>
                {step < 2 ? "Continue" : busy ? "Awakening…" : "Awaken my hero"}
              </Button>
            </div>
          </form>
        </div>
      </Card>
    </div>
  );
}

// Small line under the username field that explains the current status
function UsernameHint({ status, username }: { status: UsernameStatus; username: string }) {
  const hints: Record<UsernameStatus, { text: string; className: string; icon?: string }> = {
    idle: { text: "3–20 characters: letters, numbers and _", className: "text-muted" },
    invalid: { text: "Only letters, numbers and _ (3–20 characters)", className: "text-danger", icon: "x" },
    checking: { text: "Checking…", className: "text-muted" },
    available: { text: `@${username} is available`, className: "text-success", icon: "check" },
    taken: { text: `@${username} is taken — try another`, className: "text-danger", icon: "x" },
    error: { text: "Couldn't check right now. Is the backend running?", className: "text-danger" },
  };
  const hint = hints[status];
  return (
    <p className={`flex items-center gap-1.5 text-sm ${hint.className}`} aria-live="polite">
      {hint.icon && <Icon name={hint.icon} className="h-4 w-4" />}
      {hint.text}
    </p>
  );
}
