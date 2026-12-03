// AuthLayout: the shared look of the small "card in the middle" pages
// (forgot password, reset password). Logo on top, glowing card, background glows.
import type { ReactNode } from "react";
import Card from "./Card";
import Logo from "./Logo";

export default function AuthLayout({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 pt-[calc(2.5rem+var(--safe-top))] pb-[calc(2.5rem+var(--safe-bottom))]">
      {/* Background glows (same style as the login page) */}
      <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-[90%] rounded-full bg-primary/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/2 h-96 w-96 translate-x-[10%] rounded-full bg-accent/15 blur-3xl" />

      <div className="relative mb-8">
        <Logo />
      </div>

      <Card className="relative w-full max-w-md animate-fade-up p-6 shadow-glow sm:p-8">
        <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
        {children}
      </Card>
    </div>
  );
}
