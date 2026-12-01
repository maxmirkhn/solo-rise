// Button: our one reusable button. It can render as:
//   - a <button> (for actions)                      → default
//   - an in-app link, no page reload (pass `to`)     → <Button to="/signup">
//   - a normal link, e.g. to #faq (pass `href`)      → <Button href="#faq">
//
// Usage:
//   <Button>Save</Button>
//   <Button variant="secondary" size="lg">Learn more</Button>
//   <Button to="/signup">Sign up</Button>
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

type Variant = "primary" | "secondary" | "ghost";
type Size = "sm" | "md" | "lg";

type ButtonProps = {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  to?: string; // in-app page (uses React Router)
  href?: string; // normal link (e.g. "#faq" or another website)
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: () => void;
  className?: string; // extra classes from the parent, if needed
};

// Look of each variant
const variants: Record<Variant, string> = {
  // Blue→violet gradient with a glow that grows on hover
  primary: "bg-glow text-white shadow-glow hover:shadow-glow-lg",
  // Dark with a thin border; border turns blue on hover
  secondary: "bg-surface text-text border border-border hover:border-primary hover:bg-surface-2",
  // No background until hover
  ghost: "text-muted hover:text-text hover:bg-surface-2",
};

// Padding and text size of each size
const sizes: Record<Size, string> = {
  sm: "px-4 py-2 text-sm",
  md: "px-5 py-2.5 text-sm",
  lg: "px-7 py-3.5 text-base",
};

// Shared by every button: rounded, bold, small lift on hover, focus ring for keyboard users
const base =
  "inline-flex items-center justify-center gap-2 rounded-xl font-semibold " +
  "transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg " +
  "disabled:opacity-50 disabled:pointer-events-none cursor-pointer";

export default function Button({
  children,
  variant = "primary",
  size = "md",
  to,
  href,
  type = "button",
  disabled,
  onClick,
  className = "",
}: ButtonProps) {
  const classes = `${base} ${variants[variant]} ${sizes[size]} ${className}`;

  // In-app link version
  if (to) {
    return (
      <Link to={to} className={classes} onClick={onClick}>
        {children}
      </Link>
    );
  }

  // Normal link version
  if (href) {
    return (
      <a href={href} className={classes} onClick={onClick}>
        {children}
      </a>
    );
  }

  // Button version
  return (
    <button type={type} className={classes} disabled={disabled} onClick={onClick}>
      {children}
    </button>
  );
}
