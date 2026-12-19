import { useState } from "react";
import { Check, Timer, Ellipsis, Plus, ArrowUp, ArrowDown, Pencil, Trash2, CalendarClock } from "lucide-react";
import { type Schedule, type Task, usePlan, label } from "../context/Planner";
import { Modal } from "./Modal";
import { StartFocus } from "./FocusPanel";

export default function Tasks({ day }: { day: Schedule }) {
  const { data, busy, send, error } = usePlan();
  const [popup, set] = useState<{ mode: "menu" | "edit" | "focus" | "delete"; task?: Task }>();
  const [feedback, show] = useState<Task>();
  const close = () => set(undefined);
  const task = popup?.task,
    date = day.date,
    today = date === data!.today,
    past = date < data!.today;
  async function submit(action: object) {
    if (await send(action)) close();
  }
  async function toggle(t: Task) {
    if (await send({ kind: "check", date, id: t.id, done: !t.done, finish: data?.timer?.id === t.id })) {
      show(!t.done ? t : undefined);
    }
  }
  const full = day.tasks.length >= 5;
  const bonus = !day.rest && day.tasks.filter((t) => t.points > 0).length === 4;
  const [limit, setLimit] = useState(false);
  const index = day.tasks.findIndex((t) => t.id === task?.id);
  return (
    <section className="tasks">
      <div className="line">
        <h2>
          {today ? "Today’s tasks" : label(date, { weekday: "long" }) + "’s tasks"}{" "}
          <span className="count">{day.total}</span>
        </h2>
        {!past && (
          <button className="primary" onClick={() => (full ? setLimit(true) : set({ mode: "edit" }))}>
            <Plus />
            {bonus && !full ? "Add bonus" : "Add task"}
          </button>
        )}
      </div>
      {limit && full && (
        <p role="status" className="planNote">
          Your day is full. Move a task to another day to make room.{" "}
          <button onClick={() => setLimit(false)}>Dismiss</button>
        </p>
      )}
      {day.tasks.length > 5 && <p className="planNote">All saved tasks are here. Only four main tasks earn points.</p>}
      <div className="paper rows">
        {!day.total && <p className="empty">{day.rest ? "Rest day · No tasks required." : "No tasks scheduled."}</p>}
        {day.tasks.map((t, i) => (
          <div key={t.id} className={"task " + (t.done ? "done" : "")}>
            <button
              className="tick"
              role="checkbox"
              aria-label={(t.done ? "Undo " : "Done · ") + t.title}
              aria-checked={t.done}
              title={t.done ? "Undo completion" : "Mark done"}
              disabled={!today || busy}
              onClick={() => toggle(t)}
            >
              <span>{t.done && <Check />}</span>
            </button>
            <span className="taskname">{t.title}</span>
            <span className="points">
              {day.rest
                ? "Optional"
                : t.points
                  ? t.points + " pts"
                  : day.tasks.findIndex((x) => !x.points) === i
                    ? "Bonus"
                    : "Saved"}
              {feedback?.id === t.id && t.done && t.points > 0 ? (
                <em onAnimationEnd={() => show(undefined)}>+{t.points} points</em>
              ) : null}
            </span>
            {today && (
              <button
                title="Start focus"
                className="tool timerButton"
                aria-label={"Focus on " + t.title}
                disabled={t.done || !!data?.timer?.remaining}
                onClick={() => set({ mode: "focus", task: t })}
              >
                <Timer />
              </button>
            )}
            {!past && (
              <button
                aria-label={"Options for " + t.title}
                className="tool"
                onClick={() => set({ mode: "menu", task: t })}
              >
                <Ellipsis />
              </button>
            )}
          </div>
        ))}
      </div>
      {popup && (
        <Modal title={task?.title ?? "Add task"} close={close}>
          {popup.mode === "focus" && <StartFocus task={task} close={close} />}
          {popup.mode === "menu" && task && (
            <>
              <h2>{task.title}</h2>
              <button className="menuitem" onClick={() => set({ mode: "edit", task })}>
                <Pencil />
                Edit or reschedule
              </button>
              {[-1, 1].map((delta) => (
                <button
                  key={delta}
                  className="menuitem"
                  disabled={!day.tasks[index + delta]}
                  onClick={() => submit({ kind: "order", delta, id: task.id, date })}
                >
                  {delta < 0 ? <ArrowUp /> : <ArrowDown />}Move {delta < 0 ? "up (more points)" : "down (fewer points)"}
                </button>
              ))}
              <button className="menuitem danger" onClick={() => set({ mode: "delete", task })}>
                <Trash2 />
                Delete task
              </button>
            </>
          )}
          {popup.mode === "delete" && task && (
            <div className="stack">
              <h2>Delete “{task.title}”?</h2>
              <p>Earlier days will stay unchanged.</p>
              <button
                className="soft danger"
                onClick={() => submit({ kind: "remove", date, id: task.id, series: false })}
              >
                Delete this occurrence
              </button>
              {task.repeat !== "once" && (
                <button
                  className="soft danger"
                  onClick={() => submit({ kind: "remove", date, id: task.id, series: true })}
                >
                  Delete this and future occurrences
                </button>
              )}
            </div>
          )}
          {popup.mode === "edit" && (
            <form
              className="stack"
              onSubmit={(e) => {
                e.preventDefault();
                const fields = new FormData(e.currentTarget);
                void submit({
                  kind: "save",
                  date,
                  id: task?.id,
                  title: fields.get("title"),

                  to: fields.get("to"),
                  repeat: fields.get("repeat"),
                });
              }}
            >
              <h2>{task ? "Edit or reschedule" : "Add task"}</h2>
              <label>
                Task name
                <input name="title" autoFocus required pattern=".*\S.*" maxLength={160} defaultValue={task?.title} />
              </label>
              <p>
                Your day is worth 20 points. The top task earns the most, so put the hardest one first. Up to four tasks
                share the points; a fifth is a Bonus.
              </p>
              <label>
                Schedule
                <input type="date" name="to" required readOnly={task?.done} min={data!.today} defaultValue={date} />
              </label>
              <label>
                Repeat
                <select name="repeat">
                  <option value="once">This occurrence only</option>
                  <option value="daily">Daily (skip rest days unless starting Sunday)</option>
                  <option value="weekly">Weekly from this date</option>
                </select>
              </label>
              {task?.done && <p>Undo completion to move this task.</p>}
              <button disabled={busy} className="primary">
                <CalendarClock />
                Save task
              </button>
            </form>
          )}
          {error && <p role="alert">{error}</p>}
        </Modal>
      )}
    </section>
  );
}
