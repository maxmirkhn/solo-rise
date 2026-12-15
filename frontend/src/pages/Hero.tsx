import { Link } from "react-router-dom";
import AppShell from "../components/AppShell";
import ChallengeBanner from "../components/ChallengeBanner";
import HeroAwakens from "../components/HeroAwakens";
import PlayerCard from "../components/PlayerCard";
import QuestBoard from "../components/QuestBoard";
import YesterdayRecap from "../components/YesterdayRecap";
import { useAuth } from "../context/AuthContext";
import { dailyLine, greetingFor } from "../lib/game";
import { useStats } from "../lib/useStats";

export default function Hero() {
  const { user, justOnboarded, clearJustOnboarded } = useAuth();
  const { data: stats, reload, toast } = useStats(); // hooks must run before any early "return"
  const profile = user?.profile;
  if (!profile) return null; // can't happen (route guard), but keeps TypeScript happy

  const greeting = greetingFor(); // P3 idea

  return (
    <AppShell toast={toast}>
      {/* Plays once, right after onboarding */}
      {justOnboarded && (
        <HeroAwakens name={profile.displayName ?? "Hero"} avatar={profile.avatar} onDone={clearJustOnboarded} />
      )}

      {/* Greeting */}
      <div className="mb-6 animate-fade-up">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          {greeting.text}, <span className="text-gradient">{profile.displayName || user?.email.split("@")[0]}</span>{" "}
          {greeting.emoji}
        </h1>
        <p className="mt-1 text-muted">{dailyLine()}</p>
      </div>

      {/* P7 idea: one-line recap of yesterday, once per day */}
      <YesterdayRecap />

      {/* Today's challenge lesson, or an invite to start a challenge */}
      <ChallengeBanner />

      <Link className="soft mb-3" to="/onboarding">
        Edit name &amp; avatar
      </Link>
      <PlayerCard profile={profile} stats={stats} />

      {/* Today's quests — ticking one refreshes XP (instantly) and stats + streak (reload) */}
      <div className="mt-8">
        <QuestBoard onChange={reload} />
      </div>
    </AppShell>
  );
}
