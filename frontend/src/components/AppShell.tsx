import { useState, type ReactNode } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import {
  CalendarDays,
  CalendarCheck2,
  Timer,
  ChartNoAxesCombined,
  Settings,
  ChevronsUp,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { usePlan } from "../context/Planner";
import { FocusPanel } from "./FocusPanel";

const main = [
  ["dashboard", "Today", CalendarCheck2],
  ["planner", "Weekly Planner", CalendarDays],
  ["focus", "Focus", Timer],
  ["progress", "Progress", ChartNoAxesCombined],
] as const;
export default function AppShell({ children, toast }: { children: ReactNode; toast?: string }) {
  const { user } = useAuth(),
    { data, error, refresh } = usePlan();
  const [small, setSmall] = useState(false);
  const { pathname } = useLocation();
  const name = user?.profile?.displayName || user?.email.split("@")[0] || "Account";
  return (
    <div className={"workspace " + (small ? "compact" : "")}>
      <aside className="rail">
        <div className="brand">
          <Link to="/dashboard" aria-label="SoloRise">
            <span>
              <ChevronsUp />
            </span>
            SoloRise
          </Link>
          <button aria-label="Toggle sidebar" className="tool" onClick={() => setSmall(!small)}>
            {small ? <PanelLeftOpen /> : <PanelLeftClose />}
          </button>
        </div>
        <nav className="navigation" aria-label="Main">
          {main.map(([path, label, Icon]) => (
            <NavLink key={path} to={"/" + path} title={label} aria-label={label}>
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
