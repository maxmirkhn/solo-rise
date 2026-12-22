// The three challenge cards on the Challenges page. Edit the words here.
//
// How each card is written (on purpose):
//   hook    names the problem but takes the blame off the reader ("not lazy", "being stolen")
//   truth   one or two lines of real psychology, so it feels true, not preachy
//   rule    one small, clear action: small enough that "I can do that" is the first thought
//   steps   three short how-tos
//   pledge  the tick button is said in the first person, so ticking feels like keeping a promise
//   stuck   one line shown at random each time, a small reason to come back

export type ChallengeCard = {
  key: string;
  emoji: string;
  color: string; // accent
  gradient: string; // card background
  hook: string;
  teaser: string;
  truth: string;
  rule: string;
  steps: string[];
  quote: { text: string; by: string };
  pledge: string; // tick button
  done: string; // tick button once ticked
  stuck: string[];
};

export const CHALLENGE_CARDS: ChallengeCard[] = [
  {
    key: "focus",
    emoji: "🎯",
    color: "#2f5d46",
    gradient: "linear-gradient(150deg, #173a2b 0%, #2f5d46 60%, #3f7a5c 100%)",
    hook: "Your focus isn't weak. It's being stolen.",
    teaser: "Every buzz leaves part of your mind on the phone.",
    truth:
      "Each time you check your phone, part of your attention stays there. That's why three hours with a book can feel like twenty minutes of learning.",
    rule: "25 minutes. Phone in another room.",
    steps: ["Phone out of the room", "One topic on paper", "Timer on. Go."],
    quote: { text: "Discipline equals freedom.", by: "Jocko Willink" },
    pledge: "I protected my focus today",
    done: "Focus protected today",
    stuck: [
      "You don't need motivation. You need 25 minutes.",
      "Bored? Good. That's what focus feels like at the start.",
      "Do it badly if you have to. Just do it today.",
    ],
  },
  {
    key: "phone",
    emoji: "📵",
    color: "#b45309",
    gradient: "linear-gradient(150deg, #5c1d07 0%, #9a3c0b 55%, #c2620f 100%)",
    hook: "Your phone wakes up before you do.",
    teaser: "Whoever owns your first hour owns your day.",
    truth:
      "Apps work like slot machines: you never know when the next good post will come, so you keep pulling. Start your day there and you start it already tired.",
    rule: "First hour of the day. No phone.",
    steps: ["Charge it outside your room", "Water, wash, then work", "Mute all but calls"],
    quote: { text: "It is not that we have a short time to live, but that we waste a lot of it.", by: "Seneca" },
    pledge: "I owned my morning today",
    done: "Morning owned today",
    stuck: [
      "The reels will still be there in an hour. Your morning won't.",
      "You're not missing out. You're taking your day back.",
      "First hour is yours. Everything else can wait.",
    ],
  },
  {
    key: "start",
    emoji: "⚡",
    color: "#6d28d9",
    gradient: "linear-gradient(150deg, #24104f 0%, #4c1d95 55%, #6d3ad6 100%)",
    hook: "You're not lazy. You're avoiding a feeling.",
    teaser: "Ready comes after you start. Never before.",
    truth:
      "When a task feels hard, your brain dodges the bad feeling and grabs something easy. The fix isn't more motivation. It's a start so small you can't fear it.",
    rule: "5 minutes on your hardest task. Before anything fun.",
    steps: ["Shrink it to one line", "Set a 5-minute timer", "Hard thing first"],
    quote: {
      text: "You are in danger of living a life so comfortable and soft, that you will die without ever realizing your true potential.",
      by: "David Goggins",
    },
    pledge: "I started today",
    done: "Started today",
    stuck: [
      "Nobody feels ready. The ones who win start anyway.",
      "5 minutes. That's it. You can survive 5 minutes.",
      "Future you is begging you: just start.",
    ],
  },
];
