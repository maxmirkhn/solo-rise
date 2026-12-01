# Solo Rise — Project Plan
Real-life RPG habit app. Users complete daily quests, earn XP, level up and grow stats.
Tagline: "Rise every day."

## Rules for Claude
- Build ONLY the phase I ask for (e.g. "create P1"). Then stop and wait.
- Keep code simple, few files, comment everything. I am a learner.
- Before coding a phase, show the plan and files, wait for my OK.
- Secrets only in .env, add .env.example. Never commit or push.
- After each phase: tell me how to run and test it, and update PROGRESS.md.
- Auth: web uses httpOnly cookie, Android app uses Bearer token (Capacitor Preferences). Backend supports both.
- Use git: I will commit myself after each phase.


## Stack
frontend/: React + Vite + TypeScript + Tailwind
backend/: Node + Express + TypeScript + Prisma + PostgreSQL (Neon free)
Auth: bcrypt + JWT in httpOnly cookie. Validation: Zod.

## Design
Dark futuristic premium. Black/navy background, blue-purple glow accents, clean font (Inter), rounded cards, smooth small animations. Mobile responsive. No clutter.
One frontend only (frontend/). Must work as website + installable app. Mobile-first design, bottom tab bar on phone, sidebar on desktop.
- Be creative: in every phase, suggest 2-3 cool extra ideas (features, animations, UI touches, copy) that fit Solo Rise. Do NOT build them automatically. List them under "Ideas" in PROGRESS.md and ask me which ones I want.

## Phases
P1 — Design + Landing: design tokens, Button/Card/Input components, landing page (hero, features, how it works, FAQ, footer, Login/Signup buttons).
P2 — Auth: backend setup, User + Profile tables, register/login/logout/me APIs, login + signup pages, protected routes.
P3 — Onboarding + Player Card: pick name, username, avatar. Dashboard shows level, XP bar, rank title.
P4 — Daily Quests: add/edit/delete quests (title, stat, XP). Tick to complete = +XP. Reset daily. Level up every 100 XP with animation.
P5 — Stats + Streak: 5 stats (Strength, Intelligence, Discipline, Creativity, Consistency) grow from quests. Daily streak counter.
P6 — Achievements: badges like "First Quest", "7 Day Streak", "Level 10".
P7 — Progress: simple weekly XP chart and history.
P8 — App + Deploy: make it a PWA (installable, app icon, splash). Wrap with Capacitor to build an Android APK. Deploy web on Vercel, backend on Render.