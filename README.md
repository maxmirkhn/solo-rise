# Solo Rise

Today opens with one task and one Start button. The rest of the day is behind **See my full day**. Plan the week in Weekly Planner. New accounts start empty: type a task and press Add. Monday through Saturday each have room for up to four 5-point main tasks and one optional zero-point Bonus. One finished focus round of at least 5 minutes, or every task planned for the day, earns a streak day. After one missed day, 30 minutes of focus on the next working day continues the streak; otherwise it starts again. Sunday is a rest day and carries the streak forward. The weekly target is 120 points.

Open Profile with the bottom gear for Quests, 7-day challenges, Quest stats, Badges and Avatar & XP. Progress includes quest XP history. Planner points never change XP.

### Updating an existing database

The planner needs one additional table. With the intended database configured in backend/.env, run the following from the repository root. The SQL is additive and can be rerun. It does not reset any account, quest or XP data.

```powershell
cd backend
npx prisma db execute --schema prisma/schema.prisma --file prisma/add-planner.sql
cd ..
```

New installations can use the normal setup below. Run `npm --prefix backend test` for the planner tests. To use an isolated API during frontend development, set `SOLO_API` to its origin before starting Vite.

### Planner storage

The API serializes changes per user and rejects stale revisions. The Planner JSON document contains recurrence rules, dated task lists, celebration dates, a timestamp-based timer, and daily focus totals. A day inherits the scheduled rules until it is edited. Past days are read-only. Existing plans retain their original historical scores. The first planner request after the update records the local switch date. From then on, the first four tasks score and extra saved tasks remain visible without points. Historical reviews begin on the first planner visit. Earlier device-local Pomodoro counts lack session durations and are excluded from focus analytics.

It runs as a website, as an installable app (PWA), and as an Android app.

## Features

- **Daily quests**: add up to 20 habits. Each one has a stat (Strength, Intelligence, …) and a difficulty (10 / 20 / 30 / 50 XP). Quests reset at midnight in your own timezone.
- **Levels and ranks**: every 100 XP is a new level. Ranks go Novice → Rising Warrior → Elite → Champion → Master → Legend.
- **Perfect Day**: finish all of your quests (3 or more) to get a +25 XP bonus.
- **Stats and streaks**: 5 stats grow from the quests you finish. The quest streak is separate from the planner streak and forgives 1 missed day per week.
- **Badges**: 14 achievements to unlock, each with a progress bar.
- **Progress**: a 7-day XP chart, this week compared with last week, and your history for the last 14 days.
- **Challenges**: ready-made 7-day plans (Phone Reset, Mentality Reset, Morning Routine, Dopamine Detox, Fitness Kickstart, Study Sprint). One tap adds the daily tasks to your quests, a new lesson unlocks each day, and finishing every day gives +100 XP. Add your own in `backend/src/challenges.ts`.
- **Pomodoro**: 15-minute rounds on one task, 5-minute breaks, and a 15-minute break after every 4th round. A sound plays when time is up, and the timer keeps running on other pages and devices.
- **I'm stuck**: during a round, pick a reason (too hard, something else to do, phone, bored) and get one thing to do. Thoughts you write down wait under **For later**.
- **Try before signing up**: the homepage has a Today preview with four sample tasks and a focus timer. It resets on reload.
- **Account**: forgot-password emails, account deletion, and a privacy policy page.

## Tech stack

| Part | Built with |
|---|---|
| Frontend (`frontend/`) | React 18, Vite 6, TypeScript, Tailwind CSS v4, React Router 7, vite-plugin-pwa |
| Android app | Capacitor 8 (`frontend/android/`) |
| Backend (`backend/`) | Node 20+, Express 5, Prisma 6, Zod, JWT (httpOnly cookie or Bearer token) |
| Database | PostgreSQL on [Neon](https://neon.tech) |
| Email | [Resend](https://resend.com), for forgot-password emails |
| Hosting | Vercel (website) + Render (API) |

## Getting started

**You need:** Node.js 20 or newer, and a free Neon Postgres database.

```bash
# 1. Install everything (root, backend and frontend packages)
npm run setup

# 2. Create the backend settings file, then fill in the values
cp backend/.env.example backend/.env

# 3. Create the database tables
npm run db:push

# 4. Start the API and the website together
npm run dev
```

Open **http://localhost:5173**. The API runs on **http://localhost:4000**, and Vite forwards `/api` to it.

### Settings (`backend/.env`)

| Name | What it is |
|---|---|
| `DATABASE_URL` | Your Neon Postgres connection string |
| `JWT_SECRET` | A long random string that signs login tokens |
| `PORT` | API port (default `4000`) |
| `CLIENT_URL` | Frontend address, allowed by CORS (`http://localhost:5173`) |
| `NODE_ENV` | `development` locally, `production` online |
| `RESEND_API_KEY` | Optional. Without it, the password-reset link is printed in the terminal |
| `EMAIL_FROM` | The sender for password-reset emails |

To make a `JWT_SECRET`, run:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## Scripts

Run these from the project root:

| Command | What it does |
|---|---|
| `npm run setup` | Installs the root, backend and frontend packages |
| `npm run dev` | Starts the API (port 4000) and the website (port 5173) |
| `npm run dev:phone` | Same as `dev`, but also opens the website to other devices on your Wi-Fi |
| `npm run db:push` | Updates the database to match `backend/prisma/schema.prisma` |
| `npm run db:studio` | Opens Prisma Studio, a browser view of the database |

Run these inside `frontend/`:

| Command | What it does |
|---|---|
| `npm run build` | Type-checks and builds the website into `dist/` |
| `npm run android` | Builds the app version and syncs it into the Android project |
| `npm run icons` | Makes the PWA and Android icons from the logo files |

## Project structure

```
├── backend/
│   ├── prisma/schema.prisma   # Database tables
│   └── src/
│       ├── index.ts           # Express app, CORS, rate limits
│       ├── auth.ts            # JWT + requireAuth
│       ├── today.ts           # Dates in the user's timezone
│       └── routes/            # auth, profile, quests, stats, achievements, progress
├── frontend/
│   ├── src/
│   │   ├── pages/             # One file per page
│   │   ├── components/        # AppShell, PlayerCard, QuestBoard, …
│   │   ├── context/           # AuthContext (who is logged in)
│   │   └── lib/               # API helper, game rules, timer helpers
│   ├── android/               # Capacitor Android project
│   └── vercel.json            # Forwards /api to Render, serves the single-page app
├── docs/                      # Deploy guide, testing checklist, progress notes
└── render.yaml                # Render setup for the backend
```

## API

Every route starts with `/api`. All of them except `health` and the auth routes need you to be logged in.

| Area | Routes |
|---|---|
| Planner | `GET /planner?date=YYYY-MM-DD`, `POST /planner` with a version and action |
| Health | `GET /health` |
| Auth | `POST /auth/register`, `/auth/login`, `/auth/logout`, `/auth/forgot-password`, `/auth/reset-password` · `GET /auth/me` · `DELETE /auth/account` |
| Profile | `GET /profile/username-available?u=` · `PUT /profile` |
| Quests | `GET /quests` · `POST /quests` · `PATCH /quests/:id` · `DELETE /quests/:id` · `POST /quests/:id/complete` · `DELETE /quests/:id/complete` |
| Stats | `GET /stats` |
| Badges | `GET /achievements` |
| Progress | `GET /progress` |

The browser sends an `X-Timezone` header, so the server knows when your day starts.

## Deploying

The setup is: Neon (database) → Render (API) → Vercel (website). Vercel forwards `/api/*` to Render, so the website and the API share one domain and login cookies keep working.

[docs/DEPLOY.md](docs/DEPLOY.md) has the full steps, including building the Android APK.

## More docs

- [docs/DEPLOY.md](docs/DEPLOY.md): how to put it online and build the Android app
- [docs/TESTING.md](docs/TESTING.md): manual test checklist
- [docs/PROGRESS.md](docs/PROGRESS.md): what was built in each phase, plus an ideas list
