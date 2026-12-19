import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import Button from "../components/Button";
import Card from "../components/Card";
import TodayPreview from "../components/TodayPreview";
import Icon from "../components/Icon";
import Logo from "../components/Logo";
import { useAuth } from "../context/AuthContext";

/* =====================================================================
   DATA — the text content lives here so it's easy to edit
   ===================================================================== */

const features = [
  {
    icon: "home",
    title: "Plan once, not every day",
    text: "Write your daily plan one time. It comes back Monday to Saturday by itself. No rewriting every week.",
  },
  {
    icon: "trend",
    title: "Hard work earns more",
    text: "Every day is worth 20 points. The task you keep avoiding goes on top and earns the most, so you attack it first.",
  },
  {
    icon: "timer",
    title: "15 minutes at a time",
    text: "Short rounds for people who get bored or distracted. Stuck? One tap gives you a tiny next step.",
  },
];

const steps = [
  {
    title: "Set up once",
    text: "Write up to four things you want to do every day, hardest first. It takes one minute.",
  },
  {
    title: "Attack the hardest first",
    text: "Solo Rise shows one task: the hardest. Put your phone away and focus for 15 minutes. Then the next.",
  },
  {
    title: "Build a streak",
    text: "Finish one focus round to keep your streak. Miss a day? Focus for 30 minutes the next day and it continues.",
  },
];

const faqs = [
  {
    q: "What tasks can I add?",
    a: "Anything: study, work, exercise or chores. On your first day you write your plan once, hardest task first, and it repeats Monday to Saturday. To change a task, open Today, tap See my full day, then tap the three dots beside it and choose Edit or reschedule. You can change just that day or set the task to repeat.",
  },
  {
    q: "How do I earn 20 points a day?",
    a: "Every day is worth 20 points, shared by your tasks in order. One task earns 20. Two earn 12 and 8. Three earn 10, 6 and 4. Four earn 8, 6, 4 and 2. Put the hardest task, the one you keep avoiding, at the top. Finish everything you planned to collect all 20. From Monday through Saturday, that adds up to a weekly target of 120.",
  },
  {
    q: "Do I need to finish the Bonus task?",
    a: "No. The fifth slot is for something extra if you have time. Leaving it unchecked won’t affect your points or streak.",
  },
  {
    q: "What if the Focus timer ends before I’m done?",
    a: "Take the short break, then start the next round on the same task. The flower opens as you focus, but you decide when the work is finished. Tap Mark done when you’re ready.",
  },
  {
    q: "Can I undo a task I checked by mistake?",
    a: "Yes. Open Today, tap See my full day, then tap the green checkmark again. Solo Rise updates your points and streak, and you can check the task off again when you finish.",
  },
  {
    q: "Will taking Sunday off break my streak?",
    a: "No. Sunday is a rest day, so Saturday and Monday count as consecutive. From Monday to Saturday, one finished round, or every task you planned, keeps your streak. If you miss one day, focus for 30 minutes the next day to continue it. Missing two days in a row starts a new streak.",
  },
  {
    q: "Where can I see how my week is going?",
    a: "See my full day in Today shows your weekly points at a glance. Open Progress to see which days you finished your plan, how much time you spent focusing, and how your monthly totals compare.",
  },
];

/* =====================================================================
   SMALL HELPERS
   ===================================================================== */

// Section title: small colored label + big heading + optional subtitle
function SectionTitle({ label, title, subtitle }: { label: string; title: string; subtitle?: string }) {
  return (
    <div className="mx-auto mb-12 max-w-2xl text-center">
      <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-primary">{label}</p>
      <h2 className="font-display text-3xl font-bold sm:text-4xl">{title}</h2>
      {subtitle && <p className="mt-4 text-muted">{subtitle}</p>}
    </div>
  );
}

/* =====================================================================
   SECTIONS
   ===================================================================== */

// 1. NAVBAR — sticks to the top, blurs the page behind it
function Navbar() {
  const { user } = useAuth(); // logged in? show "Open app" instead of Log in / Sign up
  return (
    <header className="sticky top-0 z-50 border-b pt-[var(--safe-top)] border-border/60 bg-bg/70 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />

        {/* Section links: hidden on phones (hidden), shown from tablet size up (md:flex) */}
        <div className="hidden items-center gap-8 text-sm text-muted md:flex">
          <a href="#features" className="transition-colors hover:text-text">
            Features
          </a>
          <a href="#how" className="transition-colors hover:text-text">
            How it works
          </a>
          <a href="#faq" className="transition-colors hover:text-text">
            FAQ
          </a>
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <Button to="/dashboard" size="sm">
              Open app
            </Button>
          ) : (
            <>
              <Button to="/login" variant="ghost" size="sm">
                Log in
              </Button>
              <Button to="/signup" size="sm">
                Sign up
              </Button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

// "Try it now": opens the real app as a guest, no email needed. Saving comes later.
function TryNow({ center = false }: { center?: boolean }) {
  const { startGuest } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function start() {
    setBusy(true);
    setError("");
    try {
      await startGuest(); // Landing sees the user and opens /dashboard
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setBusy(false);
    }
  }
  return (
    <div className={"flex flex-col items-center gap-3 " + (center ? "" : "lg:items-start")}>
      <Button size="lg" onClick={start} disabled={busy}>
        {busy ? "Opening…" : "Try it now, no sign up"}
      </Button>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error} The server may be waking up: try again in a minute.
        </p>
      )}
      <p className="text-sm text-muted">
        or{" "}
        <Link to="/signup" className="font-semibold text-primary hover:underline">
          create an account
        </Link>
      </p>
    </div>
  );
}

function Hero() {
  return (
    <section
      id="top"
      className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-9 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14 lg:py-16"
    >
      <div className="text-center lg:text-left">
        <p className="mb-4 text-sm font-semibold text-primary">For students and job seekers who get distracted</p>
        <h1 className="text-balance text-4xl leading-[1.1] font-bold tracking-tight sm:text-5xl lg:text-6xl">
          Confused? <span className="text-primary">Just do the next 15 minutes.</span>
        </h1>
        <p className="mx-auto my-5 max-w-md text-base leading-relaxed text-muted lg:mx-0 lg:text-lg">
          Plan your day once. Attack the hardest task first, one short round at a time, and build a streak that
          survives a bad day.
        </p>
        <TryNow />
      </div>
      <TodayPreview />
    </section>
  );
}

function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
      <SectionTitle label="Why it works" title="Made for days when starting feels hard" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f, i) => (
          // animationDelay makes the cards appear one after another
          <Card key={f.title} hover className="animate-fade-up" style={{ animationDelay: `${i * 80}ms` }}>
            <div className="mb-4 grid h-12 w-12 place-items-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
              <Icon name={f.icon} />
            </div>
            <h3 className="mb-2 text-lg font-bold">{f.title}</h3>
            <p className="text-sm leading-relaxed text-muted">{f.text}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}

// 4. HOW IT WORKS — 3 numbered steps
function HowItWorks() {
  return (
    <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
      <SectionTitle label="How it works" title="From a plan to a streak" />
      <div className="grid gap-5 md:grid-cols-3">
        {steps.map((s, i) => (
          <Card key={s.title} className="relative">
            <span className="mb-4 grid h-10 w-10 place-items-center rounded-full bg-glow font-extrabold text-white shadow-glow">
              {i + 1}
            </span>
            <h3 className="mb-2 text-lg font-bold">{s.title}</h3>
            <p className="text-sm leading-relaxed text-muted">{s.text}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}

// 5. FAQ — uses the built-in <details>/<summary> tags, which open/close on click with no JavaScript
function FAQ() {
  return (
    <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4 py-20 sm:px-6">
      <SectionTitle label="FAQ" title="Using Solo Rise day to day" />
      <div className="space-y-3">
        {faqs.map((f) => (
          <details
            key={f.q}
            // "group" lets the + icon below react when this <details> is open
            className="group rounded-2xl border border-border bg-surface/70 px-6 py-4 transition-colors open:border-primary/40"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
              {f.q}
              {/* + turns into × when open (rotates 45°) */}
              <span aria-hidden="true" className="text-xl text-primary transition-transform duration-200 group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-muted">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

// 6. FOOTER — final call-to-action + links + copyright
function Footer() {
  return (
    <footer className="border-t border-border">
      {/* Final call-to-action box */}
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <Card className="relative overflow-hidden px-6 py-12 text-center sm:px-12">
          <div className="pointer-events-none absolute inset-0 bg-glow opacity-10" />
          <h2 className="relative font-display text-3xl font-bold sm:text-4xl">Ready to plan your day?</h2>
          <p className="relative mx-auto mt-4 max-w-md text-muted">
            Add one small task and start. That’s all you need.
          </p>
          <div className="relative mt-8">
            <TryNow center />
          </div>
        </Card>
      </div>

      {/* Bottom bar */}
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 pb-10 sm:flex-row sm:px-6">
        <Logo />
        <div className="flex gap-6 text-sm text-muted">
          <a href="#features" className="hover:text-text">
            Features
          </a>
          <a href="#how" className="hover:text-text">
            How it works
          </a>
          <a href="#faq" className="hover:text-text">
            FAQ
          </a>
          <a href="/privacy" className="hover:text-text">
            Privacy
          </a>
        </div>
        <p className="text-sm text-muted">© {new Date().getFullYear()} Solo Rise. Rise every day.</p>
      </div>
    </footer>
  );
}

/* =====================================================================
   THE PAGE — puts all sections together in order
   ===================================================================== */

export default function Landing() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/dashboard" replace />;
  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <Hero />
        <Features />
        <HowItWorks />

        <FAQ />
      </main>
      <Footer />
    </div>
  );
}
