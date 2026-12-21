import { ChartNoAxesColumn, ChevronRight, Flag, ListChecks, Pencil, Trophy, UserRound } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import AppShell from "../components/AppShell";
import Avatar from "../components/Avatar";
import Button from "../components/Button";
import Card from "../components/Card";
import Input from "../components/Input";
import { useAuth } from "../context/AuthContext";
import { isGuest, nameOf } from "../lib/api";

export default function Account() {
  const { user, logout, deleteAccount } = useAuth();
  const profile = user?.profile;
  const guest = isGuest(user);
  const [leaving, setLeaving] = useState(false); // guest: "Leave guest mode" asks once

  // Delete flow: closed → open (asks for password) → deleting
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleDelete(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await deleteAccount(password); // account is gone → ProtectedRoute goes back to the landing page
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  }

  return (
    <AppShell>
      <h1 className="mb-6">Account &amp; settings</h1>
      <section aria-labelledby="profile">
        <h2 id="profile" className="mb-3 text-lg font-semibold">
          Profile
        </h2>
        <Card className="flex animate-fade-up items-center gap-4">
          <Avatar id={profile?.avatar} size="md" />
          <div className="min-w-0">
            <p className="truncate font-bold">{nameOf(user)}</p>
            <p className="truncate text-sm text-muted">{profile?.username && "@" + profile.username}</p>
            <p className="truncate text-sm text-muted">{guest ? "Guest · not saved yet" : user?.email}</p>
          </div>
          {guest && (
            <Button to="/signup" size="sm" className="ml-auto shrink-0">
              Save my progress
            </Button>
          )}
        </Card>

        <Card className="mt-3 p-2">
          <Link className="menuitem" to="/onboarding">
            <Pencil /> Edit name &amp; avatar <ChevronRight className="ml-auto" />
          </Link>
          <Link className="menuitem" to="/quests">
            <ListChecks /> Quests <ChevronRight className="ml-auto" />
          </Link>
          <Link className="menuitem" to="/challenges">
            <Flag /> 7-day challenges <ChevronRight className="ml-auto" />
          </Link>
          <Link className="menuitem" to="/stats">
            <ChartNoAxesColumn /> Quest stats <ChevronRight className="ml-auto" />
          </Link>
          <Link className="menuitem" to="/badges">
            <Trophy /> Badges <ChevronRight className="ml-auto" />
          </Link>
          <Link className="menuitem" to="/hero">
            <UserRound /> Avatar &amp; XP <ChevronRight className="ml-auto" />
          </Link>
        </Card>
      </section>
      <h2 className="mt-7 text-lg font-semibold">Settings</h2>
      <Card className="mt-4 flex animate-fade-up flex-col gap-1 p-2">
        <Link to="/privacy" className="rounded-xl px-4 py-3 text-sm font-semibold hover:bg-surface-2">
          Privacy Policy
        </Link>
        {guest && leaving ? (
          <div className="rounded-xl bg-surface-2 px-4 py-3 text-sm">
            <p>If you leave guest mode, you can’t come back to this progress. Save it first?</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <Button to="/signup" size="sm">
                Save my progress
              </Button>
              <Button variant="secondary" size="sm" onClick={logout}>
                Leave anyway
              </Button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={guest ? () => setLeaving(true) : logout}
            className="rounded-xl px-4 py-3 text-left text-sm font-semibold hover:bg-surface-2 cursor-pointer"
          >
            {guest ? "Leave guest mode" : "Log out"}
          </button>
        )}
      </Card>

      {/* Danger zone */}
      <section className="mt-10">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-danger">Danger zone</h2>
        <Card className="border-danger/40">
          <p className="font-bold">{guest ? "Delete guest data" : "Delete account"}</p>
          <p className="mt-1 text-sm text-muted">
            Permanently deletes your profile, plans, tasks, streak, history and badges. This can't be undone.
          </p>

          {!deleteOpen ? (
            <Button
              variant="secondary"
              className="mt-4 !border-danger/50 !text-danger"
              onClick={() => setDeleteOpen(true)}
            >
              {guest ? "Delete my guest data" : "Delete my account"}
            </Button>
          ) : (
            <form onSubmit={handleDelete} className="mt-4 flex flex-col gap-4">
              {guest ? (
                <>
                  <p className="text-sm">Delete everything you did as a guest?</p>
                  {error && (
                    <p role="alert" className="text-sm text-danger">
                      {error}
                    </p>
                  )}
                </>
              ) : (
                <Input
                  label="Type your password to confirm"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  autoFocus
                  onChange={(e) => setPassword(e.target.value)}
                  error={error}
                />
              )}
              <div className="flex gap-3">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setDeleteOpen(false);
                    setPassword("");
                    setError("");
                  }}
                  disabled={busy}
                >
                  Cancel
                </Button>
                <button
                  type="submit"
                  disabled={busy || (!guest && !password)}
                  className="flex-1 rounded-xl bg-danger px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
                >
                  {busy ? "Deleting…" : "Delete forever"}
                </button>
              </div>
            </form>
          )}
        </Card>
      </section>
    </AppShell>
  );
}
