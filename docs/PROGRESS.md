# Solo Rise — Progress

## How to run (from the project root)
```
npm run setup     # first time only: installs root + backend + frontend packages
npm run db:push   # first time + whenever backend/prisma/schema.prisma changes
npm run dev       # starts API (port 4000) + website (port 5173) together
```
Open http://localhost:5173. Stop with Ctrl+C.
Needs `backend/.env` with a real Neon `DATABASE_URL` (see `backend/.env.example`).

---

## ✅ P1 — Design + Landing (done 2026-12-01)
- `frontend/` project: React 18 + Vite 6 + TypeScript + Tailwind v4
- Design tokens in `frontend/src/index.css` (colors, Inter font, glow shadows, animations)
- Components: `Button`, `Card`, `Input`
- Landing page `frontend/src/pages/Landing.tsx`: navbar, hero with Player Card preview, 6 features, how it works, FAQ, footer
- Folder renamed `web/` → `frontend/`

## ✅ P2 — Auth (done 2026-12-01)
**Backend** (`backend/`, Express 5 + Prisma 6 + Postgres)
- Tables: `User` (email, passwordHash) and `Profile` (displayName, username, avatar, level, xp, onboarded) — empty profile created at signup
- APIs: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `GET /api/health`
- bcrypt password hashing, JWT (7 days) in httpOnly cookie `sr_token` + token in response body for the Android app; `requireAuth` accepts cookie OR `Authorization: Bearer`
- Zod validation, rate limit (20 tries / 15 min on login + register), same error for wrong email or wrong password

**Frontend**
- Pages: `/login`, `/signup` (one `AuthPage`), `/dashboard` (placeholder, protected)
- `AuthContext` (who's logged in), `ProtectedRoute` / `GuestRoute`, `lib/api.ts` fetch helper
- Vite proxies `/api` → `localhost:4000`
- Landing shows "Open app" when logged in

**Tested** (with a temporary local database): register, validation errors, duplicate email, login, wrong password, /me with cookie and with Bearer token, bad token, logout, rate limit → all pass.

**Notes / for later**
- When logged out, the browser console shows a red `401` for `/api/auth/me`. That's normal: it's the "am I logged in?" check answering "no".
- `npm audit` in backend warns about packages inside the Prisma CLI tool (dev-only, not in the running server). Fix comes when we move to Prisma 7.
- P8: website on Vercel + API on Render are different domains, and some browsers (Safari) block cross-site cookies. Plan: have Vercel forward `/api` to Render (a "rewrite"), same idea as the Vite proxy, so cookies stay same-site.

## ✅ P3 — Onboarding + Player Card (done 2026-12-01)
**Backend**
- `routes/profile.ts`: `GET /api/profile/username-available?u=...`, `PUT /api/profile` (name 2–30, username 3–20 `a-z 0-9 _` stored lowercase + unique, avatar = one of 8 classes; sets `onboarded = true`; 409 if username taken)
- No database changes (Profile already had the fields)

**Frontend**
- `/onboarding`: 3 steps — name → username (live ✓/✗ check) → avatar (8 classes); progress bar
- Route guards: not onboarded → always `/onboarding`; onboarded can't go back to it
- `AppShell`: sidebar on desktop, top bar + bottom tab bar on phone. Tabs: Home (works), Quests / Stats / Badges / Progress (🔒 locked, show "unlock in a future update")
- `PlayerCard`: avatar, name, @username, level, rank title, XP bar, "X XP to Level N"
- Ranks (`lib/game.ts`): Lv 1 Novice · 5 Rising Warrior · 10 Elite · 20 Champion · 35 Master · 50 Legend
- "Hero awakens" intro moved from signup to the end of onboarding, now shows the hero's name + avatar
- New shared components: `Avatar`, `Icon` (icons moved out of Landing)

**Tested** (temporary local database): username check (free / invalid / taken / own), save with bad avatar, short name, uppercase username → stored lowercase, duplicate username → 409, /me shows onboarded → all pass.

**Notes / for later**
- XP: `profile.xp` = total XP; bar shows `xp % 100`. P4 must keep `level = floor(xp / 100) + 1` in sync when adding XP.
- No "edit profile" page yet (name/avatar can only be set once). Could add later.

## ✅ P4 — Daily Quests (done 2026-12-02)
**Backend**
- New tables: `Quest` (title, stat, xp), `QuestCompletion` (one per quest per day, keeps a copy of stat + xp; survives quest delete), `DailyBonus` (Perfect Day, one per day)
- `routes/quests.ts`: list, add, edit, delete, complete (tick), uncomplete (untick)
- Daily reset = "done" means "has a completion for today". Today is computed in the user's timezone (browser sends `X-Timezone` header). No cron job.
- Completing runs in a transaction: completion + Perfect Day check + XP + level. Double-tick → 409.
- Level = floor(xp / 100) + 1, recalculated on every tick/untick (untick can lower the level)
- Limits: 20 quests, title 1–60 chars, XP 10/20/30/50, 5 stats

**Frontend**
- `QuestBoard` (Dashboard + new Quests tab): tick/untick, "+20 XP" float, done counter + day progress bar, ✎ edit
- `QuestForm` pop-up: title, stat chips, difficulty, delete with confirm (bottom sheet on phone)
- `LevelUp`: full-screen animation, shows "New rank" when the rank changes
- Player Card updates instantly (`updateProfile` in AuthContext)
- Board reloads when you return to the tab (catches the midnight reset)
- Idea: starter quests on an empty board. Idea: Perfect Day (all 3+ quests → +25 XP, gold banner; untick takes it back)

**Tested** (temporary local database): validation, create, tick, double-tick 409, level up at 100 XP, Perfect Day bonus + revoke on untick + re-award, other user can't touch your quests (404), timezone days, junk timezone → UTC, edit, delete keeps XP, 20-quest limit → all pass.

**Run:** `npm run db:push` once (new tables), then `npm run dev`.

**Notes / for later**
- Someone could change their device timezone to tick quests "twice" around midnight. Accepted: it only cheats yourself.
- P5 can compute stats from `QuestCompletion` (stat + xp per row) — no new data needed.

## ✅ P5 — Stats + Streak (done 2026-12-02)
**Backend**
- `GET /api/stats` → `{ stats: { strength: 12, ... }, streak: { current, longest, doneToday, restUsedThisWeek } }`
- Nothing new stored (no db:push needed): calculated from `QuestCompletion`
- Stat points = quest XP ÷ 10 (Easy +1, Normal +2, Hard +3, Epic +5). Perfect Day bonus XP doesn't count toward stats. Untick removes points; deleting a quest keeps them.
- Streak: a day counts if ≥ 1 quest done (your timezone). Today is "in progress" until midnight. Counts active days.
- Rest day (idea): 1 missed day per week (Mon–Sun) is forgiven if the day before was active. 2 missed days in a row always break it.
- `today.ts`: date helpers (today in user's timezone, add days, week id) — `todayFor` moved here from quests.ts

**Frontend**
- Stats tab unlocked: big streak card (current, best, flame name, "keep your streak" warning, rest-day note, next flame) + 5 stat cards with 👑 on the strongest
- Player Card: streak badge + 5 mini stat bars
- Ticking a quest refreshes stats + streak (`useStats` hook, `QuestBoard onChange`)
- Idea: flame color evolves — orange (1+) → blue (7+) → purple (30+) → gold (100+); "🔥 Streak saved! Day N" toast on the first quest of the day

**Tested**: streak rules unit test (10 cases: empty, today, yesterday-pending, rest day, 2 misses, 2 rest days same week, different weeks, longest kept) → all pass. `/api/stats` on a temporary database: logged out 401, fresh user zeros, points per stat, untick removes, delete keeps → pass.

## ✅ P6 — Achievements (done 2026-12-02)
**Backend**
- `GET /api/achievements` → 14 badges with progress / target / unlocked. Defined in one list in `routes/achievements.ts` (add a badge = add a line)
- Nothing stored, no db:push: checked live from completions, longest streak, level, Perfect Days, stats
- Badges: First Quest, Quest Hunter (10), Quest Veteran (50), Centurion (100), On Fire (3-day streak), 7 Day Streak, Unstoppable (30), Rising Warrior (Lv 5), Level 10, Champion (Lv 20), Perfect Day, Flawless (7 Perfect Days), Well-Rounded (all 5 stats), Specialist (50 in one stat)
- `getStatsAndStreak()` in stats.ts is shared with achievements

**Frontend**
- Badges tab unlocked: "X / 14 unlocked", grouped by category, locked = grey + progress bar, unlocked = glow
- "🏆 Badge unlocked: ..." toast right after the quest that unlocks it (`useStats` now also loads achievements)

**Tested** (isolated server on port 4100 + temporary database): logged out 401, fresh user 0/14, first quest → First Quest, all 5 stats + 5 quests → Perfect Day + Well-Rounded, progress numbers correct → pass.

**Note:** built without a separate plan/OK step at the user's request (short session). Manual test checklist for P1–P6: `docs/TESTING.md`.

## ✅ P7 — Progress (done 2026-12-02)
**Backend**
- `GET /api/progress` → last 7 days (xp, quests, perfect), this week vs previous week XP, last 14 days of history grouped by day, yesterday recap
- Nothing stored, no db:push (built from QuestCompletion + DailyBonus). Deleted quests show as "Deleted quest" in history.

**Frontend**
- Progress tab unlocked: total XP + ▲/▼ vs previous week, 7-bar chart (today highlighted, Perfect Days gold), history list
- Idea: hero title from your top stat on the Player Card (Titan / Scholar / Stoic / Artisan / Steadfast)
- Idea: "📜 Yesterday: 3 quests · +105 XP · 💪 Strength +7" on Home, once per day (remembered in browser storage), ✕ to hide

**Tested** (isolated server on port 4100 + temporary database): logged out 401, fresh user empty, with backdated data: chart values, Perfect Day flag, this/last week totals, history grouping, yesterday recap → pass.

**Note:** built without a separate plan/OK step (user asked to build fast). Test checklist: `docs/TESTING.md` → P7.

## 🟡 P8 — App + Deploy (code done 2026-12-02 — your deploy steps: `docs/DEPLOY.md`)
**PWA (installable website)**
- `vite-plugin-pwa`: web manifest (name, dark theme/background, standalone, start at /dashboard) + service worker (caches app files, NEVER `/api`)
- Icons from `frontend/public/icon.svg` → favicon, 64/192/512, maskable, Apple touch icon (`npm run icons`)

**Android app (Capacitor 8)**
- `frontend/capacitor.config.ts` (appId `com.solorise.app`), `frontend/android/` project, icons + dark splash from `frontend/assets/logo.svg`
- Login in the app: Bearer token saved with Capacitor Preferences (`AuthContext`), sent by `api.ts`. Website still uses the httpOnly cookie.
- App calls the online site from `frontend/.env.app` (`VITE_API_URL`). `npm run android` = build in app mode + sync.
- Capacitor 8 (not 9) because Capacitor 9 needs Node 24 and this PC has Node 22.

**Deploy config**
- `render.yaml` (backend Blueprint: build, start, health check, env vars; Render generates JWT_SECRET)
- `frontend/vercel.json`: `/api/*` → Render, everything else → `index.html`. Same-site for the browser, so cookies work (fixes the Safari cross-site cookie problem noted in P2).
- Backend: CORS allows CLIENT_URL (comma list) + app origins (`https://localhost`, `capacitor://localhost`); `TRUST_PROXY` env (2 behind Vercel → Render); build = `prisma generate && tsc`

**Still to do (needs your accounts):** GitHub push → Render → Vercel → build APK. Step by step in `docs/DEPLOY.md`.

**Notes**
- `npm audit` in frontend: 4 moderate in build-only tools (glob/minimatch inside vite-plugin-pwa). Not shipped to users.
- Render free plan sleeps after 15 min idle (first request ~50 s).
- Local dev and online share the same Neon database.


## ✅ Fixes after project check (2026-12-02)
- **Phone safe areas**: `viewport-fit=cover` + `--safe-top` / `--safe-bottom` CSS variables (Capacitor's `--safe-area-inset-*` or `env()`). Top bars, bottom tab bar, quest sheet, auth/onboarding pages no longer hide behind the status/nav bar.
- **Forgot password**: `POST /api/auth/forgot-password` + `/api/auth/reset-password`, new `PasswordReset` table (only a SHA-256 hash of the token is stored, 30 min, one use, max 1 email/min/account, same answer for unknown emails). Emails via Resend (`backend/src/email.ts`); no key locally → link printed in the terminal. Pages: `/forgot-password`, `/reset-password`.
- **Delete account** (Google Play requirement): `DELETE /api/auth/account` with password → deletes user + everything (cascade). `/account` page (tap avatar) with log out + danger zone.
- **Privacy Policy** page `/privacy` (linked from landing footer, signup, account). ⚠️ Change `CONTACT_EMAIL` in `frontend/src/pages/Privacy.tsx`.
- **Cookie**: `SameSite=Lax` everywhere (was None in production) — stronger protection against cross-site attacks; works because Vercel serves /api on the same domain.
- Landing FAQ: "There is an Android app too."
- `db:push` already run on Neon (new PasswordReset table). Render needs `RESEND_API_KEY` (in render.yaml / DEPLOY.md).
- **Tested** (isolated server port 4100 + temp DB): SameSite=Lax, forgot (known/unknown email same answer), bad token, reset, link reuse blocked, old password rejected, new works, delete wrong/right password, 0 rows left → all pass.
- **Not done yet** (from the check): Android back button (#2), crash screen (#6), edit profile (#7), README (#8), Neon dev branch (#9).

## ✅ Landing upgrade: try before sign up (2026-12-02)
- **Playable demo hero** on the landing page (`DemoHero.tsx`): no login, no server calls. Tick 3 sample quests → +XP float, stats grow, streak lights up, **LEVEL UP!** burst at 100 XP → "Keep my hero — sign up free" box. Remembered in browser storage, "Reset demo" link.
- **New card design**: animated glowing border (`glow-border` in index.css, pure CSS), avatar inside an **XP ring** (`XpRing.tsx`), rank color, 5 stats, live **"Quests reset in hh:mm:ss"** (`ResetCountdown.tsx`).
- **Rank ladder** section on the landing page (Novice → Legend in rank colors) + honest facts under the hero (Free · No ads · Phone + computer · Delete your data anytime).
- Real app: XP ring around the avatar on the Player Card, reset countdown on the quest board.
- Original design only (no anime characters/assets). No new libraries (+~23 KB). Animations are CSS-only and turn off with "reduce motion".
- **Checked** with phone emulation (390 px, no sideways scroll) + desktop screenshots, and by clicking the demo: level-up, stats, streak, sign-up box, remembered after reload → OK.

---

## Ideas
| # | Idea | Phase | Status |
|---|---|---|---|
| 1 | Password strength as an XP bar (Weak → Rookie → Warrior → Legend) | P2 | ✅ Built (`PasswordStrength.tsx`) |
| 2 | "A new hero awakens" intro after signup | P2 | ✅ Built (`HeroAwakens.tsx`) |
| 3 | One command (`npm run dev` at root) runs frontend + backend | P2 | ✅ Built (root `package.json`) |
| 4 | Rank frames — Player Card border/glow color changes with rank | P3 | ✅ Built (`PlayerCard.tsx`, `lib/game.ts`) |
| 5 | 🎲 Roll button suggests a random username | P3 | ✅ Built (`Onboarding.tsx`) |
| 6 | Time-based greeting + daily motivational line | P3 | ✅ Built (`Dashboard.tsx`, `lib/game.ts`) |
| 7 | Starter quests — one-tap suggestions on an empty board | P4 | ✅ Built (`QuestBoard.tsx`, `lib/game.ts`) |
| 8 | Perfect Day — all 3+ quests done → +25 XP + gold banner | P4 | ✅ Built (`routes/quests.ts`, `QuestBoard.tsx`) |
| 9 | Juicy feedback — confetti on tick / level-up + phone vibration | P4 | 💡 Not built (maybe later) |
| 10 | Stat radar chart (pentagon) on the Stats page | P5 | 💡 Not built (maybe later) |
| 11 | Evolving flame colors + "Streak saved!" toast | P5 | ✅ Built (`StreakBadge.tsx`, `useStats.ts`, `lib/game.ts`) |
| 12 | Rest day — 1 missed day per week forgiven | P5 | ✅ Built (`routes/stats.ts`) |
| 13 | Badge detail pop-up with unlock tips ("How to get it") | P6 | 💡 Not built |
| 14 | Show 3 newest badges on the Player Card | P6 | 💡 Not built |
| 15 | Secret badges (hidden until unlocked, e.g. "Night Owl": quest after midnight) | P6 | 💡 Not built |
| 16 | Weekly boss — this week's XP damages a boss (e.g. 300 HP); beat it by Sunday → badge | later | 💡 Not built (top pick for later) |
| 17 | Hero title from top stat — "Arin · The Scholar" | P7 | ✅ Built (`lib/game.ts`, `PlayerCard.tsx`) |
| 18 | "Yesterday you…" one-line recap on first open of the day | P7 | ✅ Built (`YesterdayRecap.tsx`) |
| 19 | Comeback quest — after 2+ missed days, double XP for 1 quest | later | 💡 Not built |
| 20 | Share Player Card as an image | P8? | 💡 Not built |

**Design rule (user, 2026-12-02):** keep it simple — no coins/shops/guilds/complex settings; max one new thing per screen.
