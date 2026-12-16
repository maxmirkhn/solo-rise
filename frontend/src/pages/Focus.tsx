import AppShell from "../components/AppShell";
import Comeback from "../components/Comeback";
import ForLater from "../components/ForLater";
import Pomodoro from "../components/Pomodoro";
import QuickAdd from "../components/QuickAdd";
import { usePlan } from "../context/Planner";
import { legacySessions } from "../lib/pomodoro";

export default function Focus() {
  const { data } = usePlan();
  const today = data?.week.find((d) => d.date === data.today);
  return (
    <AppShell>
      <h1>Focus</h1>
      {data && today && (
        <>
          <p className="sub">
            {data.sessions} {data.sessions === 1 ? "round" : "rounds"} today
            {legacySessions() > 0 && " · " + legacySessions() + " earlier on this device"}
          </p>
          <Comeback />
          <Pomodoro />
          {!data.timer && !today.total && today.rest && <p className="sub">No tasks today. Enjoy your rest.</p>}
          {!data.timer && !today.total && <QuickAdd />}
          <ForLater />
        </>
      )}
    </AppShell>
  );
}
