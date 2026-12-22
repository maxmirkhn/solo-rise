import { useState, type ReactNode } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import {
  CalendarCheck2,
  Timer,
  ChartNoAxesCombined,
  Settings,
  ChevronsUp,
  PanelLeftClose,
  PanelLeftOpen,
  Flag,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { isGuest, nameOf } from "../lib/api";
import { usePlan } from "../context/Planner";
import { FocusPanel } from "./FocusPanel";

// The Weekly Planner (/planner) has no button of its own: Today opens it
// ("This week" strip, "Plan tomorrow"), and Today stays highlighted there.
const main = [
  ["dashboard", "Today", CalendarCheck2],
  ["focus", "Focus", Timer],
  ["challenges", "Challenges", Flag], // 7-day plans: Phone Reset, Dopamine Detox, Study Sprint…
  ["progress", "Progress", ChartNoAxesCombined],
] as const;
export default function AppShell({ children, toast }: { children: ReactNode; toast?: string }) {
  const { user } = useAuth(),
    { data, error, refresh } = usePlan();
  const [small, setSmall] = useState(false);
  const { pathname } = useLocation();
  const name = nameOf(user);
  return (
    <div className={"workspace " + (small ? "compact" : "")}>
      <aside className="rail">
        <div className="brand">
          <Link to="/dashboard" aria-label="Solo Rise">
            <span>
              <ChevronsUp />
            </span>
            Solo Rise
          </Link>
          <button aria-label="Toggle sidebar" className="tool" onClick={() => setSmall(!small)}>
            {small ? <PanelLeftOpen /> : <PanelLeftClose />}
          </button>
        </div>
        <nav className="navigation" aria-label="Main">
          {main.map(([path, label, Icon]) => (
            <NavLink
              key={path}
              to={"/" + path}
              title={label}
              aria-label={label}
              className={({ isActive }) =>
                isActive || (path === "dashboard" && pathname.startsWith("/planner")) ? "active" : ""
              }
            >
              <Icon />
              <span>{label}</span>
              {path === "focus" && data?.timer?.since && <i />}
            </NavLink>
          ))}
        </nav>
        <NavLink
          aria-label="Profile and account settings"
          title="Profile and account settings"
          className="identity"
          to="/account"
        >
          <b>{name[0].toUpperCase()}</b>
          <span>
            <strong>{name}</strong>
            <small>Profile</small>
          </span>
          <Settings aria-hidden="true" />
        </NavLink>
      </aside>
      <main className="content">
        {isGuest(user) && (
          <div className="guestBar">
            <span>
              <strong>You’re trying Solo Rise as a guest.</strong> Save your progress so you don’t lose it.
            </span>
            <Link to="/signup">Save my progress</Link>
          </div>
        )}
        {error && (
          <div role="alert">
            {error} <button onClick={refresh}>Retry</button>
          </div>
        )}
        {!data && !error && main.some(([p]) => pathname === "/" + p) && <p role="status">Loading your plan…</p>}
        {pathname !== "/focus" && pathname !== "/dashboard" && <FocusPanel />}
        {children}
      </main>
      {toast && (
        <div className="notice" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
