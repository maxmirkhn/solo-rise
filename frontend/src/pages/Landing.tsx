// Landing page — the first page visitors see.
// Read it top to bottom: each section is a small component, and <Landing />
// at the very bottom puts them together in order.
//
//   Navbar → Hero (playable demo) → Features → RankLadder → HowItWorks → FAQ → Footer
import Button from "../components/Button";
import Card from "../components/Card";
import DemoHero from "../components/DemoHero";
import Icon from "../components/Icon";
import Logo from "../components/Logo";
import { useAuth } from "../context/AuthContext";
import { getRank } from "../lib/game";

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
  { q: "Does it work on my phone?", a: "Yes. It works in any browser, and you can install it like an app. There is an Android app too." },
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
    <header className="sticky top-0 z-50 border-b pt-[var(--safe-top)] border-border/60 bg-bg/70 backdrop-blur-md">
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

// 2. HERO — headline on the left, the PLAYABLE demo hero on the right (no login needed)
function Hero() {
  return (
    <section id="top" className="relative overflow-hidden">
      {/* Two blurred glowing circles behind the content for depth */}
      <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-[90%] rounded-full bg-primary/25 blur-3xl" />
      <div className="pointer-events-none absolute top-20 left-1/2 h-96 w-96 translate-x-[10%] rounded-full bg-accent/20 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-2">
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
          {/* Small honest facts that remove doubts */}
          <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-muted lg:justify-start">
            <li>✓ Free</li>
            <li>✓ No ads</li>
            <li>✓ Phone + computer</li>
            <li className="hidden sm:list-item">✓ Delete your data anytime</li>
          </ul>
        </div>

        {/* Right: playable demo — tick quests and watch your hero level up */}
        <div className="flex animate-fade-up justify-center lg:justify-end" style={{ animationDelay: "150ms" }}>
          <DemoHero />
        </div>
      </div>
    </section>
  );
}

// RANK LADDER — shows what you're working toward (Novice → Legend), in each rank's color
function RankLadder() {
  const ladder = [1, 5, 10, 20, 35, 50].map((lvl) => ({ level: lvl, ...getRank(lvl) }));
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <SectionTitle
        label="Ranks"
        title="Climb from Novice to Legend"
        subtitle="Every level brings you closer to the next rank — and your Player Card's glow changes color with it."
      />
      <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {ladder.map((r, i) => (
          <li
            key={r.title}
            className="animate-fade-up rounded-2xl border bg-surface/70 p-4 text-center transition-transform hover:-translate-y-1"
            style={{ borderColor: `${r.color}55`, boxShadow: `0 0 24px ${r.color}1f`, animationDelay: `${i * 70}ms` }}
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-muted">Level {r.level}+</p>
            <p className="mt-2 font-extrabold" style={{ color: r.color }}>
              {r.title}
            </p>
            {/* Little bar that gets longer up the ladder */}
            <div className="mx-auto mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
              <div className="h-full rounded-full" style={{ width: `${((i + 1) / 6) * 100}%`, backgroundColor: r.color }} />
            </div>
          </li>
        ))}
      </ol>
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
          <a href="/privacy" className="hover:text-text">Privacy</a>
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
        <RankLadder />
        <HowItWorks />
        <FAQ />
      </main>
      <Footer />
    </div>
  );
}
