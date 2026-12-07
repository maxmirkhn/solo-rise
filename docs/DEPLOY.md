# Solo Rise — Put it online + Android app

Order matters: **GitHub → Render (backend) → Vercel (website) → Android app**.
Total time: about 30–40 minutes the first time. Everything here is free.

```
Phone / browser ──► Vercel (website, https://solo-rise.vercel.app)
                       │  /api/... is forwarded (vercel.json)
                       ▼
                    Render (backend, https://solo-rise-api.onrender.com) ──► Neon (database)
```

---

## Step 1 — Push the code to GitHub

Your repo is already connected (`github.com/maxmirkhn/solo-rise`). In the project root:

```
git status
```
Check that **no `.env` file** appears in the list (only `.env.example` and `frontend/.env.app` are OK — they have no secrets). Then:
```
git add .
git commit -m "P8: PWA, Android app, deploy config"
git push
```

---

## Step 2 — Backend on Render

1. Go to **render.com** → sign up with GitHub.
2. **New +** → **Blueprint** → pick the `solo-rise` repo → Render reads `render.yaml`.
3. It asks for 3 values:
   - **DATABASE_URL** → your Neon connection string (same one as in `backend/.env`)
   - **CLIENT_URL** → `https://solo-rise.vercel.app` for now (you'll fix it in step 3 if Vercel gives a different address)
   - **RESEND_API_KEY** → for "Forgot password" emails: sign up at **resend.com** → **API Keys** → **Create** → paste it. (You can leave it empty and add it later — everything else works without it.)

   > 📧 Until you verify your own domain in Resend, emails are sent from `onboarding@resend.dev` and **only reach the email you signed up to Resend with**. Fine for testing. For real users: Resend → Domains → add your domain, then change `EMAIL_FROM` in Render.
4. Click **Apply**. Wait for the build (3–5 min) until it says **Live**.
5. Test: open **https://solo-rise-api.onrender.com/api/health** → you should see `{"ok":true,"app":"Solo Rise API"}`.

> ⚠️ If the name `solo-rise-api` was taken, Render gives a different address (shown at the top of the service page). Then open `frontend/vercel.json` and replace `https://solo-rise-api.onrender.com` with your address. Commit + push.

> 💤 Free plan: the backend **sleeps after 15 minutes** without visitors. The first request after that takes ~50 seconds. That's normal on the free plan.

---

## Step 3 — Website on Vercel

1. Go to **vercel.com** → sign up with GitHub.
2. **Add New… → Project** → import `solo-rise`.
3. **Root Directory** → click **Edit** → choose **`frontend`**. (Framework: Vite is detected automatically.)
4. Click **Deploy**. Wait ~1 minute.
5. Your address is shown, e.g. `https://solo-rise.vercel.app` (could be `solo-rise-xyz.vercel.app`).

**If your Vercel address is NOT `https://solo-rise.vercel.app`:**
- Render → your service → **Environment** → set **CLIENT_URL** to your real Vercel address → Save (it redeploys).
- Edit `frontend/.env.app` → `VITE_API_URL=` your real Vercel address (no `/` at the end). Commit + push.

**Test the website:** open your Vercel address → Sign up → onboarding → add a quest → tick it. Everything from `docs/TESTING.md` should work online.

---

## Step 4 — Install it like an app (PWA)

- **Android (Chrome):** open your Vercel address → menu ⋮ → **Install app** / **Add to Home screen**.
- **iPhone (Safari):** Share button → **Add to Home Screen**.
- **Desktop (Chrome/Edge):** install icon at the right end of the address bar.

It opens full-screen with the Solo Rise icon and a dark splash screen.

---

## Step 5 — Android APK

Do this **after** step 3 (the app talks to your Vercel address from `frontend/.env.app`).

```
cd d:\Development\WebProjects\solo-rise\frontend
npm run android
npx cap open android
```

Android Studio opens. Wait until the bottom bar stops loading ("Gradle sync"), then:
- **Build → Build App Bundle(s) / APK(s) → Build APK(s)**
- When done, click **locate** in the pop-up. The file is
  `frontend/android/app/build/outputs/apk/debug/app-debug.apk`

**Install on your phone:** copy `app-debug.apk` to the phone (USB, Google Drive, WhatsApp to yourself…) → tap it → allow "Install unknown apps" → Install.

Or plug in the phone with USB debugging on and press ▶ **Run** in Android Studio.

> The debug APK is for you and testers. Publishing on the Play Store needs a **signed release** build + a Google Play developer account ($25 one-time) — a later step.

**After changing any app code:** run `npm run android` again, then rebuild the APK.

---

## Before the Play Store

- Open `frontend/src/pages/Privacy.tsx` and change `CONTACT_EMAIL` to your real email.
- In the Play Console you'll be asked for:
  - **Privacy policy URL** → `https://<your-vercel-address>/privacy`
  - **Account deletion URL** → `https://<your-vercel-address>/account` (log in → Delete account)

---

## Good to know

| Thing | Note |
|---|---|
| Database | Local dev and the online site use the **same Neon database**. Fine for now. Later you can make a separate Neon branch for development. |
| Changing the database (schema.prisma) | Run `npm run db:push` from your computer — it updates Neon for both. |
| Updating the online site | Just `git push`. Vercel and Render redeploy automatically. |
| App icon | Edit `frontend/public/icon.svg` and `frontend/assets/logo.svg`, then `cd frontend` → `npm run icons` → `npm run android`. |
| Secrets | Only in `backend/.env` (your computer) and the Render dashboard. Never in Git. Render created its own `JWT_SECRET`, so online logins are separate from local ones. |

## If something goes wrong

| Problem | Fix |
|---|---|
| Render build fails | Render → service → **Logs**. Most common: DATABASE_URL missing or wrong. |
| Website loads but sign up fails | Check `https://<render-address>/api/health` works. Check the address in `frontend/vercel.json` matches Render. |
| First request very slow | Render free plan waking up (~50 s). Wait and retry. |
| App shows "Can't reach the server" | `frontend/.env.app` has the wrong address → fix it → `npm run android` → rebuild APK. |
| App: logged out every time | Make sure you rebuilt after `npm run android`. |
