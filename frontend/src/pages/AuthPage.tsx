// AuthPage: ONE page for both Log in and Sign up.
//   <AuthPage mode="login" />   → /login
//   <AuthPage mode="signup" />  → /signup
// After success, the user is logged in and <GuestRoute> (App.tsx) sends them to /dashboard.
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import Button from "../components/Button";
import Card from "../components/Card";
import Input from "../components/Input";
import Logo from "../components/Logo";
import PasswordStrength from "../components/PasswordStrength";
import { useAuth } from "../context/AuthContext";
import { isGuest } from "../lib/api";

type Mode = "login" | "signup";

// All the text that changes between the two modes
const copy = {
  login: {
    title: "Welcome back",
    subtitle: "Log in to see your plan for today.",
    button: "Log in",
    busy: "Logging in…",
    switchText: "New to Solo Rise?",
    switchLink: "Create an account",
    switchTo: "/signup",
  },
  signup: {
    title: "Create your account",
    subtitle: "Add one task and start.",
    button: "Create account",
    busy: "Creating account…",
    switchText: "Already have an account?",
    switchLink: "Log in",
    switchTo: "/login",
  },
};

// A guest on the Sign up page saves their progress instead of making a new, empty account
const save = {
  ...copy.signup,
  title: "Save your progress",
  subtitle: "Add your email and a password. Your tasks, rounds and streak stay.",
  button: "Save my progress",
  busy: "Saving…",
};

export default function AuthPage({ mode }: { mode: Mode }) {
  const { user, login, signup, saveProgress } = useAuth();
  const guest = isGuest(user);
  const text = guest && mode === "signup" ? save : copy[mode];

  // Form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState(""); // shown under the password field
  const [serverError, setServerError] = useState(""); // shown in the red box (e.g. "Email already in use")
  const [busy, setBusy] = useState(false); // true while waiting for the server

  async function handleSubmit(e: FormEvent) {
    e.preventDefault(); // stop the browser from reloading the page
    setServerError("");
    setPasswordError("");

    // Quick check before asking the server (the server checks again — never trust only the browser)
    if (mode === "signup" && password.length < 8) {
      setPasswordError("Password must be at least 8 characters");
      return;
    }

    setBusy(true);
    try {
      if (mode === "login") await login(email, password);
      else if (guest) await saveProgress(email, password);
      else await signup(email, password);
      // Success: no need to navigate — GuestRoute redirects to /dashboard automatically
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 pt-[calc(2.5rem+var(--safe-top))] pb-[calc(2.5rem+var(--safe-bottom))]">
      {/* Background glows (same style as the landing hero) */}
      <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-[90%] rounded-full bg-primary/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/2 h-96 w-96 translate-x-[10%] rounded-full bg-accent/15 blur-3xl" />

      <div className="relative mb-8">
        <Logo />
      </div>

      <Card className="relative w-full max-w-md animate-fade-up p-6 shadow-glow sm:p-8">
        <h1 className="text-2xl font-bold">{text.title}</h1>
        <p className="mt-1 text-sm text-muted">{text.subtitle}</p>
        {guest && mode === "login" && (
          <p className="mt-4 rounded-xl bg-surface-2 px-4 py-3 text-sm text-muted">
            You’re using Solo Rise as a guest. Logging in to another account leaves this guest progress behind. To
            keep it, <Link className="font-semibold text-primary underline" to="/signup">save your progress</Link>{" "}
            instead.
          </p>
        )}

        {/* Server error box */}
        {serverError && (
          <div role="alert" className="mt-6 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
            {serverError === "Email already in use" ? (
              <>This email already has an account. <Link className="font-semibold underline" to="/login">Log in</Link> or <Link className="font-semibold underline" to="/forgot-password">reset your password</Link>.</>
            ) : serverError}
          </div>
        )}

        {/* noValidate = we show our own error messages instead of the browser's popups */}
        <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-5">
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Input
            label="Password"
            type={showPassword ? "text" : "password"}
            // Lets password managers know whether to fill a saved password or suggest a new one
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            placeholder={mode === "signup" ? "At least 8 characters" : "Your password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={passwordError}
            required
            right={
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="rounded-lg px-2 py-1 text-xs font-semibold text-muted hover:bg-surface-2 hover:text-text cursor-pointer"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            }
          />

          {/* Login: link to the forgot-password page */}
          {mode === "login" && (
            <Link to="/forgot-password" className="-mt-2 self-end text-sm font-semibold text-primary hover:underline">
              Forgot password?
            </Link>
          )}

          {/* Idea #1: strength meter, only when creating an account */}
          {mode === "signup" && <PasswordStrength password={password} />}

          <Button type="submit" size="lg" disabled={busy || !email || !password} className="mt-1 w-full">
            {busy ? text.busy : text.button}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          {text.switchText}{" "}
          <Link to={text.switchTo} className="font-semibold text-primary hover:underline">
            {text.switchLink}
          </Link>
        </p>
        {guest && (
          <p className="mt-3 text-center text-sm">
            <Link to="/dashboard" className="font-semibold text-muted hover:text-text hover:underline">
              Back to my plan
            </Link>
          </p>
        )}
        {mode === "signup" && (
          <p className="mt-3 text-center text-xs text-muted">
            By creating an account you agree to our{" "}
            <Link to="/privacy" className="underline hover:text-text">
              Privacy Policy
            </Link>
            .
          </p>
        )}
      </Card>
    </div>
  );
}
