// QuestForm: pop-up for adding OR editing a quest.
//   <QuestForm onClose=... onSaved=... />                       → add
//   <QuestForm quest={q} onClose=... onSaved=... onDeleted=... /> → edit (+ delete)
// On phones it slides up from the bottom; on bigger screens it sits in the middle.
import { useEffect, useState, type FormEvent } from "react";
import { api, type Quest } from "../lib/api";
import { DIFFICULTIES, STATS } from "../lib/game";
import Button from "./Button";
import Input from "./Input";

type Props = {
  quest?: Quest; // if given → edit mode
  onClose: () => void;
  onSaved: (quest: Quest) => void;
  onDeleted?: (id: string) => void;
};

export default function QuestForm({ quest, onClose, onSaved, onDeleted }: Props) {
  const isEdit = !!quest;
  const [title, setTitle] = useState(quest?.title ?? "");
  const [stat, setStat] = useState(quest?.stat ?? "strength");
  const [xp, setXp] = useState(quest?.xp ?? 20);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false); // "Are you sure?" step

  // Close with the Escape key
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return setError("Give your quest a title");
    setBusy(true);
    setError("");
    try {
      const body = { title: title.trim(), stat, xp };
      const data = isEdit
        ? await api<{ quest: Quest }>(`/quests/${quest.id}`, { method: "PATCH", body })
        : await api<{ quest: Quest }>("/quests", { method: "POST", body });
      onSaved(data.quest);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!quest) return;
    setBusy(true);
    try {
      await api(`/quests/${quest.id}`, { method: "DELETE" });
      onDeleted?.(quest.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  }

  return (
    // Dark backdrop — clicking it closes the pop-up
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quest-form-title"
        // stopPropagation = clicks inside the box don't reach the backdrop
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md animate-pop-in rounded-t-3xl border border-border bg-surface p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-glow sm:rounded-3xl sm:pb-6"
      >
        <h2 id="quest-form-title" className="text-xl font-extrabold tracking-tight">
          {isEdit ? "Edit quest" : "New quest"}
        </h2>

        {error && (
          <div role="alert" className="mt-4 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-5 flex flex-col gap-5">
          <Input
            label="Quest"
            placeholder="e.g. 20 push-ups"
            value={title}
            maxLength={60}
            autoFocus
            onChange={(e) => setTitle(e.target.value)}
          />

          {/* Stat picker */}
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Trains</legend>
            <div className="flex flex-wrap gap-2">
              {STATS.map((s) => {
                const selected = stat === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setStat(s.id)}
                    className="flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-semibold transition-all cursor-pointer"
                    // The selected stat glows in its own color
                    style={
                      selected
                        ? { borderColor: s.color, backgroundColor: `${s.color}1f`, color: s.color }
                        : { borderColor: "var(--color-border)", color: "var(--color-muted)" }
                    }
                  >
                    <span>{s.emoji}</span> {s.name}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Difficulty picker */}
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Difficulty</legend>
            <div className="grid grid-cols-4 gap-2">
              {DIFFICULTIES.map((d) => {
                const selected = xp === d.xp;
                return (
                  <button
                    key={d.xp}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setXp(d.xp)}
                    className={
                      "flex flex-col items-center rounded-xl border py-2 transition-all cursor-pointer " +
                      (selected ? "border-primary bg-primary/10 text-text" : "border-border text-muted hover:border-primary/40")
                    }
                  >
                    <span className="text-sm font-semibold">{d.label}</span>
                    <span className={`text-xs ${selected ? "text-primary" : ""}`}>+{d.xp} XP</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="flex gap-3">
            <Button variant="secondary" size="lg" onClick={onClose} disabled={busy}>
              Cancel
            </Button>
            <Button type="submit" size="lg" className="flex-1" disabled={busy || !title.trim()}>
              {busy ? "Saving…" : isEdit ? "Save" : "Add quest"}
            </Button>
          </div>
        </form>

        {/* Delete (edit mode only) — asks once to be sure */}
        {isEdit && (
          <div className="mt-5 border-t border-border pt-4 text-center">
            {confirmDelete ? (
              <div className="flex items-center justify-center gap-3 text-sm">
                <span className="text-muted">Delete this quest?</span>
                <button type="button" onClick={handleDelete} disabled={busy} className="font-semibold text-danger hover:underline cursor-pointer">
                  Yes, delete
                </button>
                <button type="button" onClick={() => setConfirmDelete(false)} className="text-muted hover:text-text cursor-pointer">
                  No
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => setConfirmDelete(true)} className="text-sm font-semibold text-danger/80 hover:text-danger cursor-pointer">
                Delete quest
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
