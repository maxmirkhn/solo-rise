// AppShell: the frame around every logged-in page.
//   Desktop (md and up): sidebar on the left
//   Phone:               small top bar + bottom tab bar
// Locked tabs show 🔒 and a little "Unlocks soon" message — each one opens in a later phase.
import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Avatar from "./Avatar";
import Icon from "./Icon";
import Logo from "./Logo";
import PomodoroTimer, { PomodoroButton } from "./PomodoroTimer";

// The app's sections. `to` = page link, `locked` = not built yet.
const TABS = [
  { label: "Home", icon: "home", to: "/dashboard", locked: false },
  { label: "Quests", icon: "sword", to: "/quests", locked: false }, // unlocked in P4
  { label: "Stats", icon: "chart", to: "/stats", locked: false }, // unlocked in P5
  { label: "Badges", icon: "trophy", to: "/badges", locked: false }, // unlocked in P6
  { label: "Progress", icon: "trend", to: "/progress", locked: false }, // unlocked in P7
];

// toast (optional): a message from the page, e.g. "🔥 Streak saved! Day 6"
export default function AppShell({ children, toast: pageToast }: { children: ReactNode; toast?: string }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const profile = user?.profile;
  const [toast, setToast] = useState(""); // "Quests unlock soon" message
  const [timerOpen, setTimerOpen] = useState(false); // phone: Pomodoro pop-up

  // Hide the toast after 2 seconds
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2000);
    return () => clearTimeout(timer);
  }, [toast]);

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  // Draws one tab item. `variant` decides sidebar (row) vs bottom bar (stacked) look.
  // (A plain function we call, not a <Component>, so React doesn't rebuild the tabs on every render.)
  function renderTab(tab: (typeof TABS)[number], variant: "side" | "bottom") {
    const layout =
      variant === "side"
        ? "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold"
        : "flex flex-1 flex-col items-center gap-1 py-2 text-[11px] font-semibold";

    if (tab.locked) {
      return (
        <button
          type="button"
          onClick={() => setToast(`${tab.label} unlock in a future update 🔒`)}
          className={`${layout} text-muted/50 cursor-pointer transition-colors hover:text-muted`}
          aria-label={`${tab.label} (locked)`}
        >
          <span className="relative">
            <Icon name={tab.icon} className="h-5 w-5" />
            <Icon name="lock" className="absolute -right-1.5 -bottom-1 h-3 w-3 text-muted" />
          </span>
          {tab.label}
        </button>
      );
    }

    // NavLink knows when its page is open → `isActive` styles it as selected
    return (
      <NavLink
        to={tab.to}
        className={({ isActive }) =>
          `${layout} transition-colors ${
            isActive
              ? variant === "side"
                ? "bg-primary/10 text-text shadow-[inset_3px_0_0_var(--color-primary)]"
                : "text-primary"
              : "text-muted hover:text-text"
          }`
        }
      >
        <Icon name={tab.icon} className="h-5 w-5" />
        {tab.label}
      </NavLink>
    );
  }

  return (
    <div className="min-h-screen">
      {/* ---------- Desktop sidebar ---------- */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-border bg-surface/60 backdrop-blur-md md:flex">
        <div className="px-6 py-6">
          <Logo />
        </div>
        <nav className="flex flex-1 flex-col gap-1 px-3" aria-label="Main">
          {TABS.map((tab) => (
            <div key={tab.label} className="contents">{renderTab(tab, "side")}</div>
          ))}
        </nav>
        {/* Pomodoro: 25 min focus / 5 min break */}
        <div className="mx-3">
          <PomodoroTimer />
        </div>
        {/* Who's logged in (click → Account page) + log out */}
        <div className="m-3 flex items-center gap-3 rounded-2xl border border-border bg-surface-2/60 p-3">
          <Link to="/account" className="flex min-w-0 flex-1 items-center gap-3 rounded-xl hover:opacity-80" title="Account">
            <Avatar id={profile?.avatar} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">{profile?.displayName}</p>
              <p className="truncate text-xs text-muted">@{profile?.username}</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-text cursor-pointer"
            aria-label="Log out"
            title="Log out"
          >
            <Icon name="logout" className="h-5 w-5" />
          </button>
        </div>
      </aside>

      {/* ---------- Phone top bar ---------- */}
      <header className="sticky top-0 z-40 flex h-[calc(3.5rem+var(--safe-top))] items-center pt-[var(--safe-top)] justify-between border-b border-border/60 bg-bg/80 px-4 backdrop-blur-md md:hidden">
        <Logo />
        <div className="flex items-center gap-3">
          <PomodoroButton open={timerOpen} onClick={() => setTimerOpen((o) => !o)} />
          {/* Avatar → Account page (log out + delete account live there) */}
          <Link to="/account" aria-label="Account" className="rounded-xl transition-transform active:scale-95">
            <Avatar id={profile?.avatar} size="sm" />
          </Link>
        </div>
      </header>

      {/* ---------- Phone Pomodoro pop-up (tap outside to close) ---------- */}
      {timerOpen && (
        <div className="fixed inset-0 z-50 md:hidden" onClick={() => setTimerOpen(false)}>
          <div
            className="absolute top-[calc(4rem+var(--safe-top))] right-4 w-64 animate-pop-in rounded-2xl bg-surface shadow-glow"
            onClick={(e) => e.stopPropagation()}
          >
            <PomodoroTimer />
          </div>
        </div>
      )}

      {/* ---------- Page content ----------
          md:pl-64 = room for the sidebar on desktop; pb = room for the bottom bar on phones (+ the phone's own nav bar) */}
      <main className="px-4 pt-6 pb-[calc(7rem+var(--safe-bottom))] sm:px-6 md:pl-72 md:pr-8 md:pt-10 md:pb-12">
        <div className="mx-auto max-w-3xl">{children}</div>
      </main>

      {/* ---------- Phone bottom tab bar ---------- */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-surface/90 pb-[var(--safe-bottom)] backdrop-blur-md md:hidden"
        aria-label="Main"
      >
        {TABS.map((tab) => (
          <div key={tab.label} className="contents">{renderTab(tab, "bottom")}</div>
        ))}
      </nav>

      {/* ---------- Toast ---------- */}
      {(pageToast || toast) && (
        <div
          role="status"
          className="fixed bottom-[calc(6rem+var(--safe-bottom))] left-1/2 z-50 -translate-x-1/2 animate-fade-up whitespace-nowrap rounded-xl border border-border bg-surface-2 px-4 py-2.5 text-sm shadow-glow md:bottom-8"
        >
          {pageToast || toast}
        </div>
      )}
    </div>
  );
}
