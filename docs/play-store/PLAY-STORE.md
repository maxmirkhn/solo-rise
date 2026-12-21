# Solo Rise on the Play Store

Copy each answer into Play Console. Google changes its forms sometimes, so if a question looks different, answer what is true for the app.

## 1. Before uploading

- [x] Contact email: `sohmirzone@gmail.com` (in `frontend/src/lib/contact.ts`)
- [ ] Merge to `main`, then check that these pages open:
  - https://solo-rise-nine.vercel.app/privacy
  - https://solo-rise-nine.vercel.app/delete-account
- [x] App file built with this email
- [ ] Back up the folder `D:\Development\WebProjects\solo-rise-keys` somewhere private
- [ ] Install the app on a real Android phone and try: sign up, add a task, run a round, share, log out, log in

## 2. Store listing

**App name** (max 30)

    Solo Rise: Study & Focus

**Short description** (max 80)

    Confused where to start? Plan your day once and do just the next 15 minutes.

**Full description** (max 4000)

    Confused? Just do the next 15 minutes.

    Solo Rise is for students and job seekers who open the laptop and don't know where to start.

    PLAN YOUR DAY ONCE
    Write up to four main tasks, hardest first. They can repeat Monday to Saturday, so you don't rebuild your plan every morning. Sunday is a rest day.

    HARDEST FIRST
    Every day is worth 20 points. The hardest task earns the most, and Solo Rise shows you that one first. One task on the screen, one button.

    JUST 15 MINUTES
    Start a short focus round and watch your flower open. Feels hard? Make it smaller: pick one tiny next step and continue. If a thought distracts you, save it for later.

    A STREAK THAT SURVIVES A BAD DAY
    Missed a day? Focus for 30 minutes the next day and keep your streak.

    7-DAY CHALLENGES
    Phone Reset, Dopamine Detox, Morning Routine, Study Sprint and more. Each has a short lesson and a few small tasks a day.

    SEE HOW FAR YOU'VE COME
    Weekly points, focus time and streaks in one place. Share a picture of your progress when you're proud of it.

    Try it without an account. Save your progress later if you like it.

    No ads. Delete your account and data at any time.

**Images** (all in this folder)

| Play Console field | File |
|---|---|
| App icon (512 × 512) | `icon-512.png` |
| Feature graphic (1024 × 500) | `feature-graphic-1024x500.png` |
| Phone screenshots (1080 × 1920) | `screenshot-1` to `screenshot-6`, in that order |

**Category:** Productivity. **Contact email:** sohmirzone@gmail.com. **Website:** https://solo-rise-nine.vercel.app

## 3. App content

| Question | Answer |
|---|---|
| Privacy policy | https://solo-rise-nine.vercel.app/privacy |
| Ads | No, the app has no ads |
| App access | Some features need a login. Give Google a test account (make one on the live site just for this). Add the note: "You can also tap Try it now, no sign up." |
| Target age | 13–15, 16–17 and 18+. Not for children under 13 |
| News app | No |
| Government app | No |
| Financial features | None |
| Health apps form | Every app must fill this in. The app has one optional 7-day fitness challenge (tick boxes only, no health measurements). If the form offers "Activity and fitness", choose it |
| Content rating | Category: utility/productivity. No violence, sexual content, bad language, drugs or gambling. Users can't chat or see each other's content. No location sharing, no purchases |

## 4. Data safety

| Question | Answer |
|---|---|
| Does the app collect user data? | Yes |
| Is all data encrypted in transit? | Yes |
| Can people create an account? | Yes, with email and password |
| Delete account link | https://solo-rise-nine.vercel.app/delete-account |
| Is data shared with other companies? | No. Neon, Render, Vercel and Resend only process it for the app |

Data types to select. For each one: **collected, not shared, stored**.

| Type | What it is | Required? | Purpose |
|---|---|---|---|
| Personal info → Name | Display name and username | Optional | App functionality, Account management |
| Personal info → Email address | Login and password reset | Optional (guests don't give one) | App functionality, Account management |
| Personal info → User IDs | Account ID | Required | App functionality, Account management |
| App activity → Other user-generated content | Tasks and "for later" notes | Optional | App functionality |
| App activity → Other actions | Finished tasks, focus time, streaks | Required | App functionality |

Not collected: location, contacts, photos, files, messages, payments, advertising ID.

## 5. Testing and release

First use **Testing → Internal testing** to try the app on your own phone.

A personal developer account made before 13 November 2023 can then release to **Production** directly. A newer one must run a closed test first:

1. **Testing → Closed testing:** upload `app-release.aab` and add testers' Gmail addresses.
2. At least **12 testers** must stay opted in for **14 days in a row**. Invite 15 or more in case someone leaves.
3. Ask them what was confusing and note what you changed. Google asks about this.
4. Apply for **production access**, then release to production.

## 6. Building the app file

```
cd D:\Development\WebProjects\solo-rise-guest-share\frontend
npm run android
cd android
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
.\gradlew.bat bundleRelease
```

The file is `frontend\android\app\build\outputs\bundle\release\app-release.aab`.

- For **every update**, first raise `versionCode` by 1 in `frontend/android/app/build.gradle` (1 → 2 → 3).
- The build is signed with the key in `D:\Development\WebProjects\solo-rise-keys`. Never put that folder on GitHub. Keep **Play App Signing** on (the default), so Google can reset the upload key if you lose it.
