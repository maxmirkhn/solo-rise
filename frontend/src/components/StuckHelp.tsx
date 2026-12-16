// "I'm stuck": ask why, then give ONE thing to do. The timer keeps running behind it.
import { useState } from "react";
import { Brain, Hourglass, Layers, Smartphone } from "lucide-react";
import { usePlan } from "../context/Planner";
import { Modal } from "./Modal";

const reasons = [
  { id: "hard", text: "It feels too hard or scary", Icon: Brain },
  { id: "many", text: "I want to do something else too", Icon: Layers },
  { id: "phone", text: "I want to check my phone", Icon: Smartphone },
  { id: "bored", text: "I’m bored", Icon: Hourglass },
] as const;

export default function StuckHelp({ title, left, close }: { title: string; left: number; close: () => void }) {
  const { send, busy, error } = usePlan();
  const [reason, setReason] = useState<(typeof reasons)[number]["id"]>();
  const [text, setText] = useState("");
  const minutes = Math.max(1, Math.ceil(left / 60));
  const time = minutes + (minutes === 1 ? " minute" : " minutes");

  async function save(action: object) {
    if (await send(action)) close();
  }

  return (
    <Modal title="I’m stuck" close={close}>
      <div className="stack">
        {!reason && (
          <>
            <h2>What’s happening?</h2>
            <div>
              {reasons.map(({ id, text, Icon }) => (
                <button key={id} className="menuitem" onClick={() => setReason(id)}>
                  <Icon />
                  {text}
                </button>
              ))}
            </div>
          </>
        )}
        {reason === "hard" && (
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              void save({ kind: "step", text });
            }}
          >
            <h2>Make it smaller</h2>
            <p>You don’t have to solve it. Choose a step so small that you can’t fail, then do only that.</p>
            <label>
              My next tiny step
              <input
                autoFocus
                required
                pattern=".*\S.*"
                maxLength={160}
                placeholder="e.g. Read the problem once"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </label>
            <button className="primary" disabled={busy}>
              Do this step
            </button>
          </form>
        )}
        {reason === "many" && (
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              void save({ kind: "park", text });
            }}
          >
            <h2>Write it down, then let it go</h2>
            <p>It will wait in your “For later” list. Right now you are doing one thing: {title}.</p>
            <label>
              Not now, but later
              <input
                autoFocus
                required
                pattern=".*\S.*"
                maxLength={160}
                placeholder="e.g. Update my resume"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </label>
            <button className="primary" disabled={busy}>
              Save for later
            </button>
          </form>
        )}
        {reason === "phone" && (
          <>
            <h2>Put it in another room</h2>
            <p>Turn on silent mode and leave it where you can’t reach it. You have {time} left until your break.</p>
            <button className="primary" onClick={close}>
              My phone is away
            </button>
          </>
        )}
        {reason === "bored" && (
          <>
            <h2>Just {time} more</h2>
            <p>Boredom passes. Finish this round, then you can stop or change the task. Don’t switch in the middle.</p>
            <button className="primary" onClick={close}>
              Finish this round
            </button>
          </>
        )}
        {error && <p role="alert">{error}</p>}
      </div>
    </Modal>
  );
}
