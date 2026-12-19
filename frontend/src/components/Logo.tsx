// Logo: glowing gradient square with a double up-arrow + "Solo Rise".
// Clicking it goes to the landing page and scrolls to the top.
import { Link } from "react-router-dom";

export default function Logo() {
  return (
    <Link to="/" onClick={() => window.scrollTo({ top: 0 })} className="flex items-center gap-2.5 font-extrabold tracking-tight">
      <LogoMark />
      <span className="font-display text-xl font-bold tracking-normal">Solo Rise</span>
    </Link>
  );
}

// Just the glowing square — also used big in the "hero awakens" intro
export function LogoMark({ className = "h-9 w-9", iconClassName = "h-5 w-5" }: { className?: string; iconClassName?: string }) {
  return (
    <span className={`grid place-items-center rounded-xl bg-glow shadow-glow ${className}`}>
      <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className={iconClassName} aria-hidden="true">
        <path d="m6 14 6-6 6 6M6 20l6-6 6 6" />
      </svg>
    </span>
  );
}
