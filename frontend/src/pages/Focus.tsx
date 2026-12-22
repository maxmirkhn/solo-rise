import { useEffect, useState } from "react";
import AppShell from "../components/AppShell";
import PhoneDown from "../components/PhoneDown";
import ForLater from "../components/ForLater";
import Pomodoro from "../components/Pomodoro";
import QuickAdd from "../components/QuickAdd";
import { usePlan } from "../context/Planner";
import { legacySessions } from "../lib/pomodoro";

export default function Focus() {
  const { data } = usePlan();
  const today = data?.week.find((d) => d.date === data.today);
  // Phone-down mode opens by itself when a focus round starts; you can leave it and come back
  const t = data?.timer;
  const inRound = !!t && !t.rest && t.remaining > 0;
  const [calm, setCalm] = useState(true);
  useEffect(() => {
    if (inRound) setCalm(true);
  }, [inRound]);
  return (
    <AppShell>
      <h1>Focus</h1>
      {data && today && (
        <>
          <p className="sub">
            {data.sessions} {data.sessions === 1 ? "round" : "rounds"} today
            {legacySessions() > 0 && " · " + legacySessions() + " earlier on this device"}
          </p>
          <Pomodoro free calm={() => setCalm(true)} />
          {inRound && calm && <PhoneDown exit={() => setCalm(false)} />}
          {!data.timer && !today.total && <QuickAdd />}
          <ForLater />
        </>
      )}
    </AppShell>
  );
}
