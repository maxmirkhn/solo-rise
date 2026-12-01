// Card: a rounded, slightly see-through dark box with a soft border.
// Pass `hover` to make it lift and glow when the mouse is over it.
//
// Usage:
//   <Card>Some content</Card>
//   <Card hover className="p-8">Feature</Card>
import type { CSSProperties, ReactNode } from "react";

type CardProps = {
  children: ReactNode;
  hover?: boolean;
  className?: string;
  style?: CSSProperties; // used e.g. to delay the fade-in animation
};

export default function Card({ children, hover = false, className = "", style }: CardProps) {
  // bg-surface/70 = surface color at 70% opacity; backdrop-blur blurs what's behind it ("glass" look)
  const base = "rounded-2xl border border-border bg-surface/70 backdrop-blur-sm p-6";
  const hoverStyles = hover
    ? "transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-glow"
    : "";

  return (
    <div className={`${base} ${hoverStyles} ${className}`} style={style}>
      {children}
    </div>
  );
}
