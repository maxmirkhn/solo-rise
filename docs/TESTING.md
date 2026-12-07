# Solo Rise — Testing Guide

Tick each box as you go. If something fails, note the step number and what you saw.

---

## 0. Start the app

```
cd d:\Development\WebProjects\solo-rise
npm run dev
```

You should see:
- blue `[api]` lines, including `✅ Solo Rise API running on http://localhost:4000`
- pink `[web]` lines, including `Local: http://localhost:5173/`

Open **http://localhost:5173**. Stop the app with **Ctrl+C**.

> Only after changing `backend/prisma/schema.prisma`: run `npm run db:push` once before `npm run dev`.
> P5 and P6 did NOT change the database, so no db:push is needed for them.

**Phone view:** press **F12**, then **Ctrl+Shift+M**, and pick a phone (e.g. iPhone SE).

---

## P1 — Landing page
- [ ] 1. Dark page with a blue/purple glow, headline **"Rise every day."** ("Rise" in a gradient)
- [ ] 2. Hero shows a sample Player Card (Arin, LV 7, XP bar)
- [ ] 3. Navbar links (Features / How it works / FAQ) scroll smoothly to each section
- [ ] 4. Feature cards lift and glow on mouse hover
- [ ] 5. FAQ questions open and close; **+** turns into **×**
- [ ] 6. Phone view: everything in one column, no sideways scrolling

## P2 — Sign up / Log in
- [ ] 1. Click **Sign up** → "Create your hero" page
- [ ] 2. Type a password: the **Password power** bar fills (Weak → Rookie → Warrior → Legend)
- [ ] 3. A password under 8 characters → error under the field
- [ ] 4. **Show / Hide** toggles the password
- [ ] 5. Sign up with an email that's already used → "Email already in use"
- [ ] 6. Log in with a wrong password → "Wrong email or password"
- [ ] 7. Refresh the page while logged in → still logged in
- [ ] 8. Log out, then open `localhost:5173/dashboard` → sent to `/login`

## P3 — Onboarding + Player Card
- [ ] 1. A NEW account goes to **Create your hero — Step 1 of 3**
- [ ] 2. Step 1: Continue stays grey until the name has 2+ characters
- [ ] 3. Step 2: type a username → "Checking…" → green **✓ available**. Type `a!` → red rule message
- [ ] 4. Step 2: **🎲 Roll** fills in a random username
- [ ] 5. Step 3: picking an avatar makes it glow; the preview updates
- [ ] 6. **Awaken my hero** → "*Name* has awakened" animation → Dashboard
- [ ] 7. Dashboard greeting matches the time of day ("Good morning/afternoon/evening")
- [ ] 8. Player Card: avatar, name, @username, Level 1, **Novice**, XP bar
- [ ] 9. Desktop: sidebar on the left. Phone view: tab bar at the bottom
- [ ] 10. Log out and log back in → straight to Dashboard (no onboarding again)

## P4 — Daily Quests
- [ ] 1. Empty board shows **starter quests** → tap one → it's added
- [ ] 2. **+ Add** → pop-up: title, stat chips, difficulty (Easy 10 / Normal 20 / Hard 30 / Epic 50)
- [ ] 3. Tick a quest → circle fills, **"+20 XP"** floats up, Player Card XP bar grows, "1 / N done"
- [ ] 4. Untick → XP goes back down
- [ ] 5. Have 3+ quests, tick them all → gold **PERFECT DAY** banner, "+25 Perfect Day!"
- [ ] 6. Untick one after Perfect Day → banner disappears, bonus taken back
- [ ] 7. Pass 100 XP total → full-screen **LEVEL UP!** (tap to skip), card shows the new level
- [ ] 8. ✎ on a quest → change the title → saved
- [ ] 9. ✎ → **Delete quest** → **Yes, delete** → gone (XP you already earned stays)
- [ ] 10. **Quests** tab in the menu works and shows the same board
- [ ] 11. Next day (after midnight): all quests are un-ticked again

## P5 — Stats + Streak
- [ ] 1. Player Card shows a **🔥 streak badge** and 5 stat emojis with bars
- [ ] 2. First quest of the day → toast **"🔥 Streak started! Day 1"** (or "Streak saved! Day N")
- [ ] 3. **Stats** tab: big streak card (number, Best, flame name) + 5 stat cards, 👑 on the strongest
- [ ] 4. Tick a Strength quest → Strength points go up (+1 per 10 XP)
- [ ] 5. Untick it → points go back down
- [ ] 6. With a streak but nothing done today → red warning "Complete a quest today to keep your streak!"
- [ ] 7. (Over several days) miss ONE day → streak survives, "🛡️ Rest day used this week". Miss TWO days in a row → streak resets

## P6 — Achievements (Badges)
- [ ] 1. **Badges** tab unlocked in the menu → "X / 14 unlocked" + progress bar
- [ ] 2. Badges grouped: Quests, Streaks, Levels, Perfect Days, Stats
- [ ] 3. Locked badges are grey with a progress bar (e.g. "3 / 10")
- [ ] 4. Unlocked badges glow with "✓ Unlocked"
- [ ] 5. New account: complete the first quest → toast **"🏆 Badge unlocked: ⚔️ First Quest"**
- [ ] 6. Complete a quest in each of the 5 stats → **Well-Rounded** unlocks
- [ ] 7. Get a Perfect Day → **Perfect Day** badge unlocks

## P7 — Progress
- [ ] 1. **Progress** tab unlocked in the menu
- [ ] 2. Big "**X XP** — Last 7 days" number + green ▲ / red ▼ "vs previous week"
- [ ] 3. 7 bars (one per day), **Today** label highlighted, XP number above each bar
- [ ] 4. A Perfect Day bar is **gold**
- [ ] 5. Tick a quest, open Progress → today's bar is taller
- [ ] 6. **History**: days listed newest first ("Today", "Yesterday", "Mon, Nov 30"), each quest with its stat emoji and XP, "✨ Perfect Day bonus" line when earned
- [ ] 7. A deleted quest still shows in history as *Deleted quest* (XP kept)
- [ ] 8. **Hero title**: Player Card shows "@username · The Scholar" (or Titan / Stoic / Artisan / Steadfast) based on your top stat
- [ ] 9. **Yesterday recap** (needs quests done yesterday): first time you open Home today → "📜 Yesterday: 3 quests · +105 XP · 💪 Strength +7". Refresh → it's gone (shows once per day). ✕ hides it

## P8 — App + online (after following `docs/DEPLOY.md`)
- [ ] 1. `https://<render-address>/api/health` shows `{"ok":true,...}`
- [ ] 2. Your Vercel address opens the landing page (padlock 🔒 = HTTPS)
- [ ] 3. Sign up / log in / quests all work online; refresh keeps you logged in
- [ ] 4. Open `<vercel-address>/dashboard` directly → works (no 404)
- [ ] 5. **Install**: Chrome ⋮ → Install app (phone) or install icon in the address bar (PC) → opens full-screen with the Solo Rise icon
- [ ] 6. **APK**: installs on the phone, icon "Solo Rise" on the home screen, dark splash with the logo
- [ ] 7. APK: sign up / log in works; close the app completely and reopen → still logged in
- [ ] 8. APK: log out → reopen → logged out

## Fixes (after the project check)
**Phone top/bottom edges**
- [ ] 1. Android app / installed iPhone app: the top bar (logo + avatar) sits BELOW the clock/battery, not under it
- [ ] 2. The bottom tab bar sits above the phone's gesture/nav bar
- [ ] 3. The quest pop-up's buttons aren't hidden at the bottom

**Forgot password** (locally, without a Resend key, the link appears in the terminal under `📧 [DEV EMAIL]`)
- [ ] 4. Login page → **Forgot password?** → enter your email → "Check your email 📬"
- [ ] 5. Copy the link from the terminal (or the email online) → "Choose a new password" page with the strength bar
- [ ] 6. Two different passwords → "The two passwords don't match"
- [ ] 7. Save → "Password changed ✅" → log in with the NEW password works, the old one doesn't
- [ ] 8. Open the same link again → "invalid or has expired" + "Get a new link →"

**Account + delete**
- [ ] 9. Tap your avatar (top bar on phone / sidebar on desktop) → **Account** page with name, @username, email
- [ ] 10. **Privacy Policy** link opens `/privacy` (also linked in the landing footer and on the signup page)
- [ ] 11. **Delete my account** → wrong password → "Wrong password"
- [ ] 12. Right password → **Delete forever** → back on the landing page; logging in with that email fails
- [ ] ⚠️ Use a TEST account for 11–12 — deleting is permanent

## Landing demo (try before sign up)
- [ ] 1. Logged OUT, open the landing page → hero card with a moving glowing border, avatar in a ring, "Quests reset in hh:mm:ss" ticking
- [ ] 2. Tap "20 push-ups" → +20 XP floats, ring + XP grow, 💪 goes up, "🔥 1 day streak" appears
- [ ] 3. Tap a second quest → **LEVEL UP! 2** over the card → then "Keep my hero — sign up free" box
- [ ] 4. Reload the page → demo progress is still there. "Reset demo" clears it
- [ ] 5. Scroll down → "Climb from Novice to Legend" rank ladder
- [ ] 6. Logged in: Player Card avatar has the XP ring; quest board shows "resets in hh:mm:ss"

---

## If something goes wrong

| What you see | Most likely cause | Fix |
|---|---|---|
| `npm error ... Could not read package.json` | Wrong folder | `cd d:\Development\WebProjects\solo-rise` first |
| Sign up / anything → **500** in Network tab | Backend not running, or tables missing | Check the terminal shows `[api] ✅ ... running`. If it does, run `npm run db:push` |
| "Can't reach the server. Is the backend running?" | Backend stopped | Ctrl+C, then `npm run dev` again |
| Red **401** on `/api/auth/me` in Console while logged out | Normal | Nothing — it's the "am I logged in?" check answering "no" |
| Page blank | Opened `index.html` directly | Use http://localhost:5173 |

**Where to find the real error:** the terminal running `npm run dev` → the blue `[api]` lines.
