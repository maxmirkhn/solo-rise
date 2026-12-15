# Learn full-stack development with Solo Rise

Start with one question. When I tick “Read 10 pages” today, how can the app remember the XP tomorrow and still let me tick it again?

For each lesson, predict the result, trace the relevant code, run a small experiment, then explain the result in your own words. Use a disposable development account and database for exercises that change data. The first lesson needs neither.

## 1. Model a daily habit on paper

A quest describes what you plan to do. A completion records what happened on one date. One quest can have many completions. This is a **one-to-many relationship**.

Imagine a single quest, Q1, worth 20 XP. You start with 80 XP from earlier activities. No bonuses apply.

| Action | Completion records for Q1 | Profile XP | Level | Checked today? |
| --- | --- | ---: | ---: | --- |
| Open Monday morning | None | 80 | 1 | No |
| Tick Monday | Monday, 20 XP | 100 | 2 | Yes |
| Open Tuesday morning | Monday, 20 XP | 100 | 2 | No |
| Tick Tuesday | Monday, 20 XP and Tuesday, 20 XP | 120 | 2 | Yes |
| Undo Tuesday | Monday, 20 XP | 100 | 2 | No |

Find the [database models](../backend/prisma/schema.prisma). Read Quest and QuestCompletion first. A row is one stored record. A field is one value on that row. The field questId links the completion to its quest.

- The unique pair of questId and date prevents a second completion for the same quest on the same day.
- The completion copies xp and stat. Editing a quest later preserves those earlier values.
- Deleting a quest clears the link on its completions. The earned XP survives. The original title is not copied, so history cannot always show the title used at completion.
- The server [determines the local date](../backend/src/today.ts) from the timezone sent by the client. On the next quest list request it checks which quests have a record for that date. No midnight deletion is needed.

**Try it.** On Monday, after ticking Q1, change its reward to 50 XP. Tick it on Tuesday. Predict the total, then undo Tuesday.

<details>
<summary>Check your answer</summary>

Monday still earned 20. Tuesday earns 50, bringing the total to 150. Undo removes Tuesday's 50, returning the total to 100. The undo handler reads the completion's saved XP. Try explaining what would go wrong if it used the current quest price instead.

</details>

## 2. Follow one click through the application

Read only the named parts on the first pass.

1. [main.tsx](../frontend/src/main.tsx) mounts React into the HTML page. [App.tsx](../frontend/src/App.tsx) selects a page from the URL. Find /quests and follow it to [Quests.tsx](../frontend/src/pages/Quests.tsx).
2. Find toggle in [QuestBoard.tsx](../frontend/src/components/QuestBoard.tsx). It chooses POST to complete and DELETE to undo. The pending flag discourages repeated clicks while the request is in flight.
3. [api.ts](../frontend/src/lib/api.ts) sends an HTTP request. HTTP is the message format the client and server use. For quest Q1 the completion request is POST /api/quests/Q1/complete. The client supplies the ID. The server looks up the reward.
4. [index.ts](../backend/src/index.ts) directs /api/quests to the [quest router](../backend/src/routes/quests.ts). [requireAuth](../backend/src/auth.ts) identifies the user. The handler looks up the quest by both its ID and its owner.
5. Find the POST completion handler. A transaction groups the completion, eligible bonuses, and profile updates so they succeed or roll back together. The level is the number of full hundreds in total XP plus one.
6. Back in toggle, look for setQuests and updateProfile. The response changes the data React uses to draw the checkbox and XP bar. On failure, the component displays an error and requests the list again.

**Experiment.** With a configured development environment, run `npm run dev` from the repository root if the servers are stopped. See [setup](../README.md#getting-started) for first-time installation. Open the browser's developer tools, select Network, and filter by “complete”. Tick and undo one quest. Compare the method, URL, status, and returned profile. Reload and check the result.

**Debugging habit.** No request? Inspect the click handler. A 401? Check sign-in. A 404? Check the route and quest ownership. A 409 on completion? Check whether today's record already exists. Correct response but stale screen? Inspect the React state updates.

## 3. Build the skills in order

Each row is a separate practical lesson. Build the exercise in a practice copy. Move on when you can demonstrate the result and explain why it works.

| Lesson | Read | Build and check |
| --- | --- | --- |
| JavaScript and TypeScript | [Game rules](../frontend/src/lib/game.ts) and [API types](../frontend/src/lib/api.ts) | Write a level calculator. Check 0, 99, 100 and 200 XP. Expect levels 1, 1, 2 and 3. |
| React components and state | [QuestForm](../frontend/src/components/QuestForm.tsx) and [QuestBoard](../frontend/src/components/QuestBoard.tsx) | Build an in-memory list with an input and checkbox. Explain why it disappears on reload. |
| HTTP and validation | [Quest routes](../backend/src/routes/quests.ts) | Trace add, list, edit and delete. Test a blank title and an unsupported XP value. Explain why validation also runs on the server. |
| Relational data | [Schema](../backend/prisma/schema.prisma) and [database client](../backend/src/db.ts) | Draw the seven models. Predict which records remain after deleting a quest versus deleting an account. |
| Identity and permissions | [AuthContext](../frontend/src/context/AuthContext.tsx), [route guards](../frontend/src/components/ProtectedRoute.tsx), [auth](../backend/src/routes/auth.ts) and [profile](../backend/src/routes/profile.ts) | Diagram signup, onboarding, refresh and logout. Explain the difference between knowing who signed in and checking who owns a quest. |
| Transactions and bonuses | [Quest routes](../backend/src/routes/quests.ts) | Start at 60 XP with three ordinary 10 XP quests. Finish all three, then undo one. Expect 115 XP then 80. Explain the level change. |
| Dates and reports | [Stats](../backend/src/routes/stats.ts), [progress](../backend/src/routes/progress.ts) and [badges](../backend/src/routes/achievements.ts) | Compare a Monday and Wednesday streak with a Monday and Thursday streak in the same week. Explain how one rest day affects the count. |
| Challenges | [Templates](../backend/src/challenges.ts), [runs](../backend/src/routes/challenges.ts) and [progress rules](../backend/src/challengeProgress.ts) | Draw active, completed, ended and quit states. Trace what happens when you undo the final required task on the last day. |
| Local storage and time | [Pomodoro store](../frontend/src/lib/pomodoro.ts) and [Focus](../frontend/src/pages/Focus.tsx) | Start a timer, navigate away, then reload. Explain how a saved end time keeps the countdown accurate and why a second device has separate sessions. |
| Testing and release | [Testing checklist](TESTING.md), [deployment guide](DEPLOY.md) and [Vite config](../frontend/vite.config.ts) | Turn the level and streak examples into automated tests. Draw how a web request reaches the API locally and in production. Compare the Android API base URL. |

## 4. Investigate a real discrepancy

The completion handler adds a challenge reward to profile XP. The progress report sums quest completions and daily bonuses. A day with a 100 XP challenge reward can therefore show 100 XP less on the chart than the profile gained.

Before changing anything, decide what the chart promises to measure. If it should include all XP, design a test covering the final tick, undo and re-completion. Decide how to associate the reward with its earning date. Adding the user's lifetime challenge rewards to every day would inflate the chart.

## 5. Build independently

Build a study tracker from a blank folder. A student creates subjects, logs study sessions and sees weekly minutes. Allow several sessions per subject on the same day. This changes the uniqueness rule you learned in Solo Rise.

1. Write one user story and three examples with expected results.
2. Draw Subject and StudySession, including their relationship. Decide where minutes belong.
3. Build a form and list in memory. Add one API endpoint and save a session. Reload to prove it persisted.
4. Add accounts and ownership checks, then weekly totals. Test invalid minutes, two sessions on one day and a week boundary.
5. Explain the full path of one session from click to report. Rebuild that path without looking at Solo Rise.

The skill to carry forward is deciding which facts must be saved, which answers can be calculated, and how to prove the result matches the user's expectations.
