import { useState } from "react";
import { Play } from "lucide-react";
import { FocusPanel, StartFocus } from "../components/FocusPanel";
import { legacySessions } from "../lib/pomodoro";
import AppShell from "../components/AppShell";
import { Modal } from "../components/Modal";
import { usePlan, type Task } from "../context/Planner";
export default function Focus() {
  const { data, send } = usePlan();
  const [task, setTask] = useState<Task>();
  return (
    <AppShell>
      <h1>Focus</h1>
      {data && (
        <>
          <p className="sub">
            {data.sessions} sessions today{" "}
            {legacySessions() > 0 && " · " + legacySessions() + " earlier on this device"}
          </p>
          <div className="paper focusBox">
            {data.timer ? (
              <>
                <FocusPanel expanded />
                <div className="actions">
                  <button className="soft" onClick={() => send({ kind: "reset" })}>
                    Reset
                  </button>
                  <button className="soft" onClick={() => send({ kind: "skip" })}>
                    Skip to {data.timer.rest ? "focus" : "break"}
                  </button>
                </div>
              </>
            ) : (
              <StartFocus />
            )}
          </div>
          {!data.timer && (
            <>
              <h2>Choose a task</h2>
              {data.week
                .find((d) => d.date === data.today)
                ?.tasks.filter((t) => !t.done)
                .map((t) => (
                  <button className="menuitem" key={t.id} onClick={() => setTask(t)}>
                    <Play />
                    {t.title}
                  </button>
                ))}
            </>
          )}
        </>
      )}
      {task && (
        <Modal title="Start focus" close={() => setTask(undefined)}>
          <StartFocus task={task} close={() => setTask(undefined)} />
        </Modal>
      )}
    </AppShell>
  );
}
