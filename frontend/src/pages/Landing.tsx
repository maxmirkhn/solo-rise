// Landing page — the first page visitors see.
// Read it top to bottom: each section is a small component, and <Landing />
// at the very bottom puts them together in order.
//
//   Navbar → Hero → Features → HowItWorks → FAQ → Footer
import Button from "../components/Button";
import Card from "../components/Card";
import Icon from "../components/Icon";
import Logo from "../components/Logo";
import { useAuth } from "../context/AuthContext";

/* =====================================================================
   DATA — the text content lives here so it's easy to edit
   ===================================================================== */

const features = [
  { icon: "sword", title: "Daily Quests", text: "Turn habits into quests. Workout, read, study — each one is a mission." },
  { icon: "bolt", title: "XP & Levels", text: "Every quest gives XP. Hit 100 XP and you level up. Watch your hero grow." },
  { icon: "chart", title: "5 Core Stats", text: "Strength, Intelligence, Discipline, Creativity and Consistency rise with you." },
  { icon: "flame", title: "Streaks", text: "Show up every day and keep your streak alive. Miss a day and it resets." },
  { icon: "trophy", title: "Achievements", text: "Unlock badges like First Quest, 7 Day Streak and Level 10." },
  { icon: "trend", title: "Progress", text: "See your weekly XP and history. Real proof that you're getting better." },
];

const steps = [
  { title: "Create your hero", text: "Pick a name, a username and an avatar. This is you, leveled up." },
  { title: "Complete daily quests", text: "Add the habits you want to build. Tick them off to earn XP." },
  { title: "Level up in real life", text: "Gain levels, grow your stats, unlock achievements. Rise every day." },
];

const faqs = [
  { q: "Is Solo Rise free?", a: "Yes. Solo Rise is free to use." },
  { q: "What is a quest?", a: "A quest is any habit or task you want to do daily — like a 20 minute workout or reading 10 pages. Each quest is linked to a stat and gives XP." },
  { q: "How does leveling up work?", a: "Every 100 XP you earn raises your level by one. Higher levels unlock new rank titles." },
  { q: "Does it work on my phone?", a: "Yes. It works in any browser, and you can install it like an app. An Android app is coming too." },
  { q: "What happens if I miss a day?", a: "Your quests reset every day and your streak goes back to zero. Your XP and level stay — so just rise again." },
];

/* =====================================================================
   SMALL HELPERS
   ===================================================================== */

// Section title: small colored label + big heading + optional subtitle
function SectionTitle({ label, title, subtitle }: { label: string; title: string; subtitle?: string }) {
  return (
    <div className="mx-auto mb-12 max-w-2xl text-center">
      <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-primary">{label}</p>
      <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h2>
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
    <header className="sticky top-0 z-50 border-b border-border/60 bg-bg/70 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />

        {/* Section links: hidden on phones (hidden), shown from tablet size up (md:flex) */}
        <div className="hidden items-center gap-8 text-sm text-muted md:flex">
          <a href="#features" className="transition-colors hover:text-text">Features</a>
          <a href="#how" className="transition-colors hover:text-text">How it works</a>
          <a href="#faq" className="transition-colors hover:text-text">FAQ</a>
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <Button to="/dashboard" size="sm">Open app</Button>
          ) : (
            <>
              <Button to="/login" variant="ghost" size="sm">Log in</Button>
              <Button to="/signup" size="sm">Sign up</Button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

// Preview of the Player Card the user will get in P3 (fake data, just for show)
function PlayerCardPreview() {
  const stats = [
    { name: "Strength", value: 62 },
    { name: "Intelligence", value: 78 },
    { name: "Discipline", value: 85 },
  ];

  return (
    <Card className="w-full max-w-sm p-6 shadow-glow">
      {/* Top row: avatar + name + level badge */}
      <div className="flex items-center gap-4">
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-glow text-xl font-extrabold text-white">
          A
        </div>
        <div className="flex-1">
          <p className="font-bold">Arin</p>
          <p className="text-sm text-muted">@arin.rises</p>
        </div>
        <span className="rounded-lg border border-primary/40 bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">
          LV 7
        </span>
      </div>

      {/* Rank + XP bar */}
      <div className="mt-6">
        <div className="mb-2 flex justify-between text-sm">
          <span className="font-semibold text-accent">Rising Warrior</span>
          <span className="text-muted">72 / 100 XP</span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-surface-2">
          <div className="h-full w-[72%] rounded-full bg-glow" />
        </div>
      </div>

      {/* Mini stats */}
      <div className="mt-6 space-y-3">
        {stats.map((s) => (
          <div key={s.name} className="flex items-center gap-3 text-sm">
            <span className="w-24 text-muted">{s.name}</span>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
              <div className="h-full rounded-full bg-primary/80" style={{ width: `${s.value}%` }} />
            </div>
            <span className="w-6 text-right font-semibold">{s.value}</span>
          </div>
        ))}
      </div>

      {/* Streak */}
      <div className="mt-6 flex items-center gap-2 rounded-xl bg-surface-2 px-4 py-3 text-sm">
        <Icon name="flame" className="h-5 w-5 text-accent" />
        <span><span className="font-bold">12 day</span> streak</span>
      </div>
    </Card>
  );
}

// 2. HERO — the big headline at the top
function Hero() {
  return (
    <section id="top" className="relative overflow-hidden">
      {/* Two blurred glowing circles behind the content for depth */}
      <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-[90%] rounded-full bg-primary/25 blur-3xl" />
      <div className="pointer-events-none absolute top-20 left-1/2 h-96 w-96 translate-x-[10%] rounded-full bg-accent/20 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-2">
        {/* Left: text */}
        <div className="animate-fade-up text-center lg:text-left">
          <span className="inline-block rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-medium text-muted">
            ⚔️ Your life is the game
          </span>
          <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            <span className="text-gradient">Rise</span> every day.
          </h1>
          <p className="mx-auto mt-6 max-w-lg text-lg text-muted lg:mx-0">
            Solo Rise turns your habits into daily quests. Earn XP, level up and grow your real-life stats — one day at a time.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
            <Button to="/signup" size="lg">Start your journey</Button>
            <Button href="#how" variant="secondary" size="lg">See how it works</Button>
          </div>
        </div>

        {/* Right: player card preview (appears slightly after the text) */}
        <div className="flex animate-fade-up justify-center lg:justify-end" style={{ animationDelay: "150ms" }}>
          <PlayerCardPreview />
        </div>
      </div>
    </section>
  );
}

// 3. FEATURES — 6 cards in a grid (1 column on phone, 2 on tablet, 3 on desktop)
function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
      <SectionTitle
        label="Features"
        title="Everything you need to level up"
        subtitle="Simple tools that make building habits feel like playing a game."
      />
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
      <SectionTitle label="How it works" title="Three steps to start rising" />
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
      <SectionTitle label="FAQ" title="Questions? Answers." />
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
              <span className="text-xl text-primary transition-transform duration-200 group-open:rotate-45">+</span>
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
          <h2 className="relative text-3xl font-extrabold tracking-tight sm:text-4xl">
            Your level 1 starts <span className="text-gradient">today</span>.
          </h2>
          <p className="relative mx-auto mt-4 max-w-md text-muted">Create your hero and complete your first quest in under a minute.</p>
          <div className="relative mt-8">
            <Button to="/signup" size="lg">Create your hero</Button>
          </div>
        </Card>
      </div>

      {/* Bottom bar */}
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 pb-10 sm:flex-row sm:px-6">
        <Logo />
        <div className="flex gap-6 text-sm text-muted">
          <a href="#features" className="hover:text-text">Features</a>
          <a href="#how" className="hover:text-text">How it works</a>
          <a href="#faq" className="hover:text-text">FAQ</a>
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
