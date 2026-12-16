// Thoughts saved with "I'm stuck" during a round. Hidden when there are none.
import { X } from "lucide-react";
import { usePlan } from "../context/Planner";

export default function ForLater() {
  const { data, send, busy } = usePlan();
  if (!data?.later?.length) return null;
  return (
    <section className="later">
      <h2>For later</h2>
      <ul className="paper">
        {data.later.map((x) => (
          <li key={x.id}>
            <span>{x.text}</span>
            <button
              className="tool"
              aria-label={"Remove " + x.text}
              disabled={busy}
              onClick={() => send({ kind: "unpark", id: x.id })}
            >
              <X />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
