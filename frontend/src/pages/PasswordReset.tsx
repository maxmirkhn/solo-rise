// Forgot password pages:
//   /forgot-password           → type your email, we send a link
//   /reset-password?token=...  → the link from the email: choose a new password
import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import Button from "../components/Button";
import Input from "../components/Input";
import PasswordStrength from "../components/PasswordStrength";
import { api } from "../lib/api";

// Red error box used by both pages
function ErrorBox({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div role="alert" className="mt-6 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
      {message}
    </div>
  );
}

/* =====================================================================
   1. FORGOT PASSWORD — ask for the email
   ===================================================================== */
export function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/auth/forgot-password", { method: "POST", body: { email } });
      setSent(true); // same message whether the account exists or not (privacy)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <AuthLayout title="Check your email 📬" subtitle={`If an account exists for ${email}, we sent a link to reset your password.`}>
        <p className="mt-6 text-sm text-muted">The link works for 30 minutes. Don't see it? Check your spam folder.</p>
        <Button to="/login" variant="secondary" size="lg" className="mt-6 w-full">
          Back to log in
        </Button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Forgot password?" subtitle="Enter your email and we'll send you a reset link.">
      <ErrorBox message={error} />
      <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-5">
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          autoFocus
          onChange={(e) => setEmail(e.target.value)}
        />
        <Button type="submit" size="lg" disabled={busy || !email} className="w-full">
          {busy ? "Sending…" : "Send reset link"}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        Remembered it?{" "}
        <Link to="/login" className="font-semibold text-primary hover:underline">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}

/* =====================================================================
   2. RESET PASSWORD — opened from the email link
   ===================================================================== */
export function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get("token") ?? ""; // the secret part of the link
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 8) return setError("Password must be at least 8 characters");
    if (password !== confirm) return setError("The two passwords don't match");

    setBusy(true);
    try {
      await api("/auth/reset-password", { method: "POST", body: { token, password } });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  if (!token) {
    return (
      <AuthLayout title="Link not valid" subtitle="This page needs the link from your email.">
        <Button to="/forgot-password" size="lg" className="mt-6 w-full">
          Get a new link
        </Button>
      </AuthLayout>
    );
  }

  if (done) {
    return (
      <AuthLayout title="Password changed ✅" subtitle="You can now log in with your new password.">
        <Button to="/login" size="lg" className="mt-6 w-full">
          Log in
        </Button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Choose a new password" subtitle="Make it strong — your streak depends on it.">
      <ErrorBox message={error} />
      {error.includes("expired") && (
        <Link to="/forgot-password" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">
          Get a new link →
        </Link>
      )}
      <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-5">
        <Input
          label="New password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          value={password}
          autoFocus
          onChange={(e) => setPassword(e.target.value)}
        />
        <PasswordStrength password={password} />
        <Input
          label="Repeat new password"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
        <Button type="submit" size="lg" disabled={busy || !password || !confirm} className="w-full">
          {busy ? "Saving…" : "Save new password"}
        </Button>
      </form>
    </AuthLayout>
  );
}
