// Challenge templates: ready-made plans users can start with one tap.
//
// ✏️ To add your own challenge, copy one block below and change it:
//   key     unique id, lowercase-with-dashes (never change it once users have started it)
//   quests  the daily tasks. They're added to the user's quests for every day of the challenge.
//           stat: strength | intelligence | discipline | creativity | consistency
//           xp:   10 | 20 | 30 | 50
//   days    one lesson card per day (the number of cards = the length of the challenge)
//
// No database change is needed to add or edit a challenge: just edit this file and deploy.

export type ChallengeTemplate = {
  key: string;
  title: string;
  emoji: string;
  color: string; // card accent colour
  tagline: string; // one line on the card
  why: string; // shown before starting
  quests: { title: string; stat: string; xp: number }[];
  days: { title: string; tip: string }[];
};

// Bonus XP for finishing every day of a challenge
export const CHALLENGE_BONUS = 100;

export const CHALLENGES: ChallengeTemplate[] = [
  {
    key: "phone-reset",
    title: "7-Day Phone Reset",
    emoji: "📵",
    color: "#a78bfa",
    tagline: "Take back your time from your phone.",
    why: "The average person picks up their phone 100+ times a day. This week you break the autopilot and decide when you use it.",
    quests: [
      { title: "No phone for the first hour after waking", stat: "discipline", xp: 30 },
      { title: "Keep screen time under 2 hours", stat: "discipline", xp: 30 },
      { title: "Phone out of the bedroom at night", stat: "consistency", xp: 20 },
    ],
    days: [
      { title: "Measure it", tip: "Open your screen-time stats and write down yesterday's number. That's your starting point." },
      { title: "Kill the noise", tip: "Turn off every notification except calls and messages from real people." },
      { title: "Clean your home screen", tip: "Move social media apps off your home screen into a folder on the last page." },
      { title: "Go greyscale", tip: "Switch your phone to greyscale for the day. Colour is a big part of what makes apps addictive." },
      { title: "Replace the reach", tip: "Every time you reach for your phone without a reason, take 5 slow breaths or read one page instead." },
      { title: "Phone-free meals", tip: "Eat every meal today with your phone in another room. Notice the food and the people." },
      { title: "Check your result", tip: "Compare today's screen time with Day 1. Pick one rule from this week to keep for good." },
    ],
  },
  {
    key: "mind-reset",
    title: "7-Day Mentality Reset",
    emoji: "🧠",
    color: "#38bdf8",
    tagline: "Calm your mind, build a stronger mindset.",
    why: "Your mindset is a habit too. Small daily practices like stillness, gratitude and movement train your brain to be calmer and more positive.",
    quests: [
      { title: "10 minutes of meditation", stat: "discipline", xp: 20 },
      { title: "Write 3 things you're grateful for", stat: "creativity", xp: 10 },
      { title: "20-minute walk outside, no headphones", stat: "strength", xp: 20 },
    ],
    days: [
      { title: "Notice your thoughts", tip: "While meditating, don't fight your thoughts. Just label them: 'planning', 'worrying', 'remembering'." },
      { title: "Gratitude rewires", tip: "Make your 3 gratitudes specific: not 'my family' but 'Mum's call this morning'." },
      { title: "Stop comparing", tip: "Unfollow 5 accounts that make you feel worse about yourself." },
      { title: "Talk kindly to yourself", tip: "Catch one harsh thought about yourself today and rewrite it the way a good friend would say it." },
      { title: "Do one hard thing", tip: "Do the task you've been avoiding, first thing. Confidence comes from keeping promises to yourself." },
      { title: "Help someone", tip: "Do one small kind thing for someone today without telling anyone." },
      { title: "Letter to future you", tip: "Write a short note to yourself one month from now: what you learned this week and what you'll keep." },
    ],
  },
  {
    key: "morning-routine",
    title: "7-Day Morning Routine",
    emoji: "🌅",
    color: "#fbbf24",
    tagline: "Win the morning, win the day.",
    why: "A fixed morning routine removes decisions and gives you an early win before the day gets busy.",
    quests: [
      { title: "Wake up before 6:30 AM", stat: "discipline", xp: 30 },
      { title: "Drink a glass of water right after waking", stat: "consistency", xp: 10 },
      { title: "Make your bed", stat: "consistency", xp: 10 },
      { title: "10 minutes of stretching", stat: "strength", xp: 20 },
    ],
    days: [
      { title: "Set your bedtime", tip: "Early mornings start the night before. Set a bedtime 7–8 hours before your alarm." },
      { title: "Alarm across the room", tip: "Put your alarm where you have to stand up to turn it off. No snooze." },
      { title: "Prepare tonight", tip: "Lay out your clothes and fill your water glass before bed. Less to think about in the morning." },
      { title: "Get sunlight", tip: "Get outside or open a window within 30 minutes of waking. Light tells your body the day has started." },
      { title: "Routine before phone", tip: "Finish your whole routine before you open any app." },
      { title: "Plan your top 3", tip: "After your routine, write the 3 most important things you'll do today." },
      { title: "Lock it in", tip: "Write your routine on a note by your bed. It's yours now, so keep going after today." },
    ],
  },
  {
    key: "dopamine-detox",
    title: "7-Day Dopamine Detox",
    emoji: "🧘",
    color: "#22c55e",
    tagline: "Make simple things feel good again.",
    why: "Endless scrolling and junk food make normal life feel boring. A week without them resets your focus and motivation.",
    quests: [
      { title: "No social media", stat: "discipline", xp: 50 },
      { title: "No junk food or sugary drinks", stat: "strength", xp: 20 },
      { title: "1 hour of deep work", stat: "intelligence", xp: 30 },
    ],
    days: [
      { title: "Boredom is the point", tip: "You'll feel bored and restless today. That's your brain recalibrating. Let it happen." },
      { title: "Log out everywhere", tip: "Log out of social apps on every device. The extra step is enough to stop most mindless checks." },
      { title: "Slow food", tip: "Eat one meal today slowly, with no screen. Notice the taste." },
      { title: "Single-task", tip: "Do one thing at a time today. No music or videos while you work." },
      { title: "Go outside", tip: "Spend 30 minutes in nature or a park. Real-world rewards beat screen rewards." },
      { title: "Real conversation", tip: "Have a proper face-to-face or phone conversation with someone you care about." },
      { title: "What do you miss?", tip: "Write down which apps you actually missed. Bring back only what adds value, with time limits." },
    ],
  },
  {
    key: "fitness-kickstart",
    title: "7-Day Fitness Kickstart",
    emoji: "💪",
    color: "#f87171",
    tagline: "Start moving every day. No gym needed.",
    why: "You don't need a perfect plan to get fit, just daily movement. This week builds the habit with simple home exercises.",
    quests: [
      { title: "30 push-ups (any number of sets)", stat: "strength", xp: 20 },
      { title: "Walk 8,000 steps", stat: "strength", xp: 20 },
      { title: "Drink 2 litres of water", stat: "consistency", xp: 10 },
    ],
    days: [
      { title: "Find your baseline", tip: "Do as many push-ups as you can in one go and write the number down. Knee push-ups count." },
      { title: "Form over speed", tip: "Slow push-ups with a straight back beat fast sloppy ones. Quality builds strength." },
      { title: "Walk after meals", tip: "A 10-minute walk after each meal gets you most of your steps and helps digestion." },
      { title: "Sleep is training", tip: "Muscles grow while you sleep. Aim for 7–8 hours tonight." },
      { title: "Add protein", tip: "Add a protein source to every meal today: eggs, dal, paneer, chicken, yoghurt." },
      { title: "Stretch it out", tip: "Add 10 minutes of stretching tonight. Your body will thank you tomorrow." },
      { title: "Retest", tip: "Do the Day 1 test again: max push-ups in one go. Compare and keep going." },
    ],
  },
  {
    key: "study-sprint",
    title: "7-Day Study Sprint",
    emoji: "📚",
    color: "#4f7cff",
    tagline: "Study smarter with daily focus sessions.",
    why: "Short, focused sessions beat long distracted ones. Use the Focus tab's Pomodoro timer for your sessions.",
    quests: [
      { title: "2 focus sessions (use the Focus tab)", stat: "intelligence", xp: 30 },
      { title: "Read 10 pages", stat: "intelligence", xp: 20 },
      { title: "Write a 3-line summary of what you learned", stat: "creativity", xp: 10 },
    ],
    days: [
      { title: "Pick one goal", tip: "Choose one subject or skill for this week. One clear goal beats five vague ones." },
      { title: "Phone in another room", tip: "During focus sessions, keep your phone in a different room, not just face down." },
      { title: "Test yourself", tip: "Close the book and write down everything you remember. Recalling beats re-reading." },
      { title: "Teach it", tip: "Explain today's topic out loud as if to a 12-year-old. Gaps in your understanding will show up fast." },
      { title: "Same time, same place", tip: "Study at the same time and place today. Your brain links the place with focus." },
      { title: "Review the week", tip: "Read your summaries from Days 1–5. Spaced review locks memories in." },
      { title: "Plan next week", tip: "Write what you'll study next week and when. Keep the momentum going." },
    ],
  },
];

export const getChallenge = (key: string) => CHALLENGES.find((c) => c.key === key);
