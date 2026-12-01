// Quests tab: the quest board on its own page (no Player Card).
// Uses useStats only for the "🔥 Streak saved!" toast when the first quest of the day is done.
import AppShell from "../components/AppShell";
import QuestBoard from "../components/QuestBoard";
import { useStats } from "../lib/useStats";

export default function Quests() {
  const { reload, toast } = useStats();
  return (
    <AppShell toast={toast}>
      <div className="mb-6 animate-fade-up">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Quests</h1>
        <p className="mt-1 text-muted">Your daily missions. They reset every midnight.</p>
      </div>
      <QuestBoard onChange={reload} />
    </AppShell>
  );
}
