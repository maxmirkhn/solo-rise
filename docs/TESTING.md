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

> After changing `backend/prisma/schema.prisma`, run `npm run db:push` once before `npm run dev`.

**Planner tests:** `npm --prefix backend test` → 12 tests pass.

**Phone view:** press **F12**, then **Ctrl+Shift+M**, and pick a phone (e.g. iPhone SE).

---

## 1. Home page (logged out)
- [ ] 1. Light page with the headline **"Plan today's tasks. Focus on one."**
- [ ] 2. **Today preview**: tick a task → 5 / 20 pts and "1 of 4 main tasks complete"
- [ ] 3. **Start focus** in the preview → the timer counts down from 15:00. Reloading the page resets the preview
- [ ] 4. Features / How it works / FAQ links scroll to each section
- [ ] 5. FAQ questions open and close
- [ ] 6. Phone view: one column, no sideways scrolling

## 2. Sign up / Log in
- [ ] 1. **Sign up** with a password under 8 characters → error under the field
- [ ] 2. Sign up with a good password → **Today** opens empty and asks "What do you want to do today?"
- [ ] 3. Sign up with an email that's already used → "This email already has an account"
- [ ] 4. Log in with a wrong password → "Wrong email or password"
- [ ] 5. Refresh while logged in → still logged in
- [ ] 6. Log out → home page. Then open `localhost:5173/dashboard` → sent to `/login`

**Forgot password** (without a Resend key, the link appears in the terminal under `📧 [DEV EMAIL]`)
- [ ] 7. Login page → **Forgot password?** → enter your email → open the link → save a new password
- [ ] 8. The new password works and the old one doesn't
- [ ] 9. Open the same link again → "invalid or has expired"

## 3. Today
- [ ] 0. Type a task and press **Add** (or Enter). Tick **Repeat every day** → it is there tomorrow too
- [ ] 1. Today then shows **one task** and one **Start 15 minutes** button
- [ ] 2. **Change task or time** → pick another task or 5 / 15 / 25 / 45 minutes
- [ ] 3. **See my full day** shows points, all tasks and the week. Tap again to hide it

In the full day:
- [ ] 4. Tick a task → +5 points. Tick it again → the points go back
- [ ] 5. With four main tasks, the button says **Add bonus**. The bonus is worth no points
- [ ] 6. With five tasks, **Add task** → "Your day is full"
- [ ] 7. **⋯** on a task → edit, move up / down, reschedule and delete all work
- [ ] 8. Finish all four main tasks → **Streak complete** pop-up and 20 / 20 points
- [ ] 9. Tap the streak button → streak details and calendar. One finished round of 5+ minutes turns today green
- [ ] 10. "This week" shows **Goal · 120 points**, and "Weekly goal reached" only at 120
- [ ] 11. On Sunday: "Rest day", and the streak is kept
- [ ] 12. (Over several days) miss ONE day → a challenge appears: focus for 30 minutes to continue the streak. Finish it → "Streak saved!"
- [ ] 13. Miss TWO days in a row, or the challenge → the streak starts again

## 4. Focus (Pomodoro)
- [ ] 1. **Start** → "Round 1 of 4" counts down, also in the browser tab
- [ ] 2. **Pause** holds the time, **Resume** continues
- [ ] 3. Refresh or open another page → the timer is still there
- [ ] 4. Round ends → a sound, "Round complete" and **Take a 5-minute break**
- [ ] 5. Break ends → a sound, and **Start next round** continues the same task
- [ ] 6. After the 4th round, the break is 15 minutes
- [ ] 7. **Skip break** starts the next round straight away
- [ ] 8. **Mark done** finishes the task and shows the next one

**I'm stuck** (during a round)
- [ ] 9. "It feels too hard or scary" → write a tiny step → it shows on the timer
- [ ] 10. "I want to do something else too" → write it → it appears under **For later** on Focus and in the full day
- [ ] 11. "I want to check my phone" and "I'm bored" → show the minutes left

## 5. Weekly Planner
- [ ] 1. The arrows change the week. Tapping a day shows its tasks
- [ ] 2. Past days can't be edited
- [ ] 3. **Copy day** copies the tasks to another date
- [ ] 4. Next week → **Reuse previous week** copies the whole week
- [ ] 5. Add a task with **Repeat: Daily** or **Weekly** → it appears on later days

## 6. Progress
- [ ] 1. The weekly chart, all-time numbers, monthly points and calendar show your work
- [ ] 2. **View quest XP & history** opens the XP page

## 7. Profile
- [ ] 1. Profile links open: Edit name & avatar, Quests, 7-day challenges, Quest stats, Badges, Avatar & XP
- [ ] 2. **Edit name & avatar**: three steps, then the Avatar & XP page shows the new name
- [ ] 3. **Quests**: add a quest, tick it → XP goes up. Untick it → XP goes back
- [ ] 4. Tick 3 or more quests, all of them → **PERFECT DAY**, +25 XP
- [ ] 5. **7-day challenges**: start one → its daily tasks appear
- [ ] 6. **Badges**: the first finished quest unlocks "First Quest"
- [ ] 7. **Privacy Policy** opens
- [ ] 8. **Delete my account** → a wrong password is refused. The right password deletes the account and opens the home page
- [ ] ⚠️ Use a TEST account for step 8. Deleting is permanent

## 8. No connection
- [ ] 1. Stop the server, then refresh Today → **Can't reach the server** with a Retry button, not the login page
- [ ] 2. Start the server and press **Retry** → Today opens and you are still logged in

## 9. Online and Android (after following `docs/DEPLOY.md`)
- [ ] 1. `https://<render-address>/api/health` shows `{"ok":true,...}`
- [ ] 2. Your Vercel address opens the home page, and sign up / log in / tasks work
- [ ] 3. Open `<vercel-address>/dashboard` directly → no 404
- [ ] 4. **Install** from Chrome → opens full-screen with the Solo Rise icon
- [ ] 5. APK: log in, close the app completely and reopen → still logged in
- [ ] 6. APK: the top and bottom bars aren't hidden behind the clock or the gesture bar

---

## If something goes wrong

| What you see | Most likely cause | Fix |
|---|---|---|
| `npm error ... Could not read package.json` | Wrong folder | `cd d:\Development\WebProjects\solo-rise` first |
| "Can't reach the server" | Backend stopped, or no internet | Ctrl+C, then `npm run dev` again |
| **500** in the Network tab | Database tables missing | Run `npm run db:push` |
| Page blank | Opened `index.html` directly | Use http://localhost:5173 |

**Where to find the real error:** the terminal running `npm run dev` → the blue `[api]` lines.
