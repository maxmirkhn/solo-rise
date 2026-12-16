// The simplest way to add a task for today: type it, press Add.
// Dates, weekly repeats and editing stay in the full day and the Weekly Planner.
import { useRef, useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { usePlan } from "../context/Planner";

export default function QuickAdd() {
  const { data, send, busy } = usePlan();
  const [title, setTitle] = useState("");
  const [daily, setDaily] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const day = data?.week.find((d) => d.date === data.today);
  if (!data || !day || day.rest || day.tasks.length >= 5) return null;
  const empty = !day.tasks.length;

  async function add(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const date = data!.today;
    if (await send({ kind: "save", date, to: date, title, repeat: daily ? "daily" : "once" })) {
      setTitle("");
      setDaily(false);
      input.current?.focus(); // ready for the next one
    }
  }

  return (
    <form className={"quickAdd " + (empty ? "first" : "")} onSubmit={add}>
      {empty && (
        <>
          <h2>What do you want to do today?</h2>
          <p>Add one small task. You can add more later.</p>
        </>
      )}
      <div className="quickRow">
        <input
          ref={input}
          aria-label="New task"
          placeholder={empty ? "e.g. Read 10 pages" : "Add another task"}
          maxLength={160}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button className="primary" disabled={busy || !title.trim()}>
          <Plus />
          Add
        </button>
      </div>
      {(empty || title) && (
        <label>
          <input type="checkbox" checked={daily} onChange={(e) => setDaily(e.target.checked)} />
          Repeat every day
        </label>
      )}
    </form>
  );
}
