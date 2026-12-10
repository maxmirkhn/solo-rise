// QuestBoard: today's quests. Tick to earn XP, untick to undo, ✎ to edit/delete, + to add.
// Used on the Dashboard and on the Quests page.
//
// Also handles:
//   - "+20 XP" floating text when ticking
//   - the LEVEL UP screen
//   - Perfect Day bonus banner (P4 idea #2)
//   - starter quest suggestions when the board is empty (P4 idea #1)
//   - reloading when you come back to the tab (so quests reset after midnight)
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api, type Profile, type Quest } from "../lib/api";
import { PERFECT_DAY_BONUS, PERFECT_DAY_MIN_QUESTS, STARTER_QUESTS, getStat } from "../lib/game";
import Button from "./Button";
import Card from "./Card";
import Icon from "./Icon";
import LevelUp from "./LevelUp";
import QuestForm from "./QuestForm";
import ResetCountdown from "./ResetCountdown";

// What the server answers when you tick a quest
type CompleteResponse = {
  profile: Profile;
  xpGained: number;
  bonusXp: number;
  challengeBonus: number;
  leveledUp: boolean;
  perfectDay: boolean;
};

const GOLD = "#fbbf24";

// onChange: called after a quest is ticked/unticked, so the page can refresh stats + streak (P5)
// challengeOnly: show only challenge quests, without add/starter/Perfect Day extras (Challenges page)
export default function QuestBoard({ onChange, challengeOnly = false }: { onChange?: () => void; challengeOnly?: boolean }) {
  const { user, updateProfile } = useAuth();

  const [quests, setQuests] = useState<Quest[] | null>(null); // null = still loading
  const [perfectDay, setPerfectDay] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState<string | null>(null); // quest id being ticked right now
  const [floats, setFloats] = useState<Record<string, string>>({}); // questId → "+20 XP"
  const [levelUp, setLevelUp] = useState<{ level: number; previous: number } | null>(null);
  const [form, setForm] = useState<{ quest?: Quest } | null>(null); // null = closed, {} = add, {quest} = edit
  const [addingStarter, setAddingStarter] = useState<string | null>(null);
  const floatTimers = useRef<number[]>([]);

  /* ---------- Load quests ---------- */
  const load = useCallback(async () => {
    try {
      const data = await api<{ quests: Quest[]; perfectDay: boolean }>("/quests");
      setQuests(data.quests);
      setPerfectDay(data.perfectDay);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't load quests.");
      setQuests((q) => q ?? []);
    }
  }, []);

  useEffect(() => {
    load();
    // Reload when you return to the tab/app — e.g. after midnight, ticks reset
    const onVisible = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      floatTimers.current.forEach(clearTimeout); // stop timers if we leave the page
    };
  }, [load]);

  /* ---------- Floating "+XP" text ---------- */
  function showFloat(questId: string, text: string) {
    setFloats((f) => ({ ...f, [questId]: text }));
    const timer = window.setTimeout(() => {
      setFloats((f) => {
        const next = { ...f };
        delete next[questId];
        return next;
      });
    }, 1200); // same length as the xp-float animation
    floatTimers.current.push(timer);
  }

  /* ---------- Tick / untick ---------- */
  async function toggle(quest: Quest) {
    if (pending) return; // one at a time
    setPending(quest.id);
    setError("");
    const previousLevel = user?.profile?.level ?? 1;

    try {
      if (!quest.completedToday) {
        const res = await api<CompleteResponse>(`/quests/${quest.id}/complete`, { method: "POST" });
        setQuests((qs) => qs!.map((q) => (q.id === quest.id ? { ...q, completedToday: true } : q)));
        updateProfile(res.profile); // Player Card XP bar moves
        showFloat(
          quest.id,
          [
            `+${res.xpGained} XP`,
            res.bonusXp && `+${res.bonusXp} Perfect Day!`,
            res.challengeBonus > 0 && `+${res.challengeBonus} Challenge complete! 🏆`,
          ]
            .filter(Boolean)
            .join("  ·  "),
        );
        if (res.perfectDay) setPerfectDay(true);
        if (res.leveledUp) setLevelUp({ level: res.profile.level, previous: previousLevel });
      } else {
        const res = await api<{ profile: Profile }>(`/quests/${quest.id}/complete`, { method: "DELETE" });
        setQuests((qs) => qs!.map((q) => (q.id === quest.id ? { ...q, completedToday: false } : q)));
        updateProfile(res.profile);
        setPerfectDay(false); // the server took the bonus back (if there was one)
      }
      onChange?.(); // let the page refresh stats + streak
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      load(); // get back in sync with the server
    } finally {
      setPending(null);
    }
  }

  /* ---------- Starter quests (idea #1) ---------- */
  async function addStarter(starter: (typeof STARTER_QUESTS)[number]) {
    setAddingStarter(starter.title);
    try {
      const data = await api<{ quest: Quest }>("/quests", { method: "POST", body: starter });
      setQuests((qs) => [...(qs ?? []), data.quest]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setAddingStarter(null);
    }
  }

  const closeLevelUp = useCallback(() => setLevelUp(null), []);

  /* ---------- Render ---------- */

  if (quests === null) {
    // Loading skeleton: 3 grey bars
    return (
      <div className="space-y-3" aria-label="Loading quests">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-[72px] animate-pulse rounded-2xl bg-surface-2/60" />
        ))}
      </div>
    );
  }

  const shown = challengeOnly ? quests.filter((q) => q.challenge) : quests;
  const doneCount = shown.filter((q) => q.completedToday).length;
  const total = shown.length;
  // Suggestions the user hasn't already added
  const starters = STARTER_QUESTS.filter((s) => !quests.some((q) => q.title.toLowerCase() === s.title.toLowerCase()));

  return (
    <section>
      {/* Header: title, counter, add button */}
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">{challengeOnly ? "Today's Challenge Tasks" : "Today's Quests"}</h2>
          {total > 0 && (
            <p className="text-sm text-muted">
              <span className="font-semibold text-text">{doneCount}</span> / {total} done
              <span className="mx-1.5">·</span>
              resets in <ResetCountdown className="text-text" />
            </p>
          )}
        </div>
        {total > 0 && !challengeOnly && (
          <Button size="sm" onClick={() => setForm({})}>
            <Icon name="plus" className="h-4 w-4" /> Add
          </Button>
        )}
      </div>

      {/* Progress bar for the day */}
      {total > 0 && (
        <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-surface-2">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${(doneCount / total) * 100}%`, background: perfectDay ? GOLD : "linear-gradient(90deg, var(--color-primary), var(--color-accent))" }}
          />
        </div>
      )}

      {/* Perfect Day banner / hint (idea #2) */}
      {challengeOnly ? null : perfectDay ? (
        <div
          className="mb-4 flex animate-pop-in items-center gap-3 rounded-2xl border px-4 py-3"
          style={{ borderColor: `${GOLD}80`, backgroundColor: `${GOLD}14`, boxShadow: `0 0 30px ${GOLD}33` }}
        >
          <span style={{ color: GOLD }}>
            <Icon name="star" className="h-6 w-6 shrink-0" />
          </span>
          <div>
            <p className="font-extrabold tracking-wide" style={{ color: GOLD }}>PERFECT DAY</p>
            <p className="text-sm text-muted">All quests complete. +{PERFECT_DAY_BONUS} bonus XP earned.</p>
          </div>
        </div>
      ) : (
        total >= PERFECT_DAY_MIN_QUESTS &&
        doneCount < total && (
          <p className="mb-4 flex items-center gap-1.5 text-xs text-muted">
            <Icon name="star" className="h-3.5 w-3.5" />
            Finish all {total} for a Perfect Day: +{PERFECT_DAY_BONUS} XP
          </p>
        )
      )}

      {error && (
        <div role="alert" className="mb-4 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}

      {/* ---------- Empty board: starter quests (idea #1) ---------- */}
      {total === 0 && !challengeOnly && (
        <Card className="animate-fade-up text-center">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl border border-primary/30 bg-primary/10 text-primary">
            <Icon name="sword" className="h-7 w-7" />
          </div>
          <p className="font-semibold">Your quest board is empty</p>
          <p className="mt-1 text-sm text-muted">Tap a starter quest to add it, or create your own.</p>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {starters.map((s) => {
              const stat = getStat(s.stat);
              return (
                <button
                  key={s.title}
                  type="button"
                  disabled={addingStarter !== null}
                  onClick={() => addStarter(s)}
                  className="flex items-center gap-1.5 rounded-xl border border-border bg-surface-2/60 px-3 py-2 text-sm transition-all hover:-translate-y-0.5 hover:border-primary/50 disabled:opacity-50 cursor-pointer"
                >
                  <span>{stat.emoji}</span>
                  {addingStarter === s.title ? "Adding…" : s.title}
                  <span className="text-xs text-muted">+{s.xp}</span>
                </button>
              );
            })}
          </div>

          <Button className="mt-6" onClick={() => setForm({})}>
            <Icon name="plus" className="h-4 w-4" /> Create your own
          </Button>
        </Card>
      )}

      {/* ---------- Quest list ---------- */}
      {total > 0 && (
        <ul className="space-y-3">
          {shown.map((q) => {
            const stat = getStat(q.stat);
            const done = q.completedToday;
            return (
              <li
                key={q.id}
                className="relative flex items-center gap-3 rounded-2xl border bg-surface/70 p-3 transition-colors sm:gap-4 sm:p-4"
                style={{ borderColor: done ? `${stat.color}55` : "var(--color-border)" }}
              >
                {/* The tick button */}
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={done}
                  aria-label={`${done ? "Undo" : "Complete"} ${q.title}`}
                  disabled={pending === q.id}
                  onClick={() => toggle(q)}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 transition-all hover:scale-110 disabled:opacity-60 cursor-pointer"
                  style={{
                    borderColor: stat.color,
                    backgroundColor: done ? stat.color : "transparent",
                    boxShadow: done ? `0 0 16px ${stat.color}80` : "none",
                  }}
                >
                  {done && <Icon name="check" className="h-5 w-5 animate-pop-in text-bg" />}
                </button>

                {/* Title + stat + XP */}
                <div className="min-w-0 flex-1">
                  <p className={`truncate font-semibold transition-colors ${done ? "text-muted line-through" : ""}`}>{q.title}</p>
                  <p className="mt-0.5 flex items-center gap-2 text-xs">
                    <span style={{ color: stat.color }}>
                      {stat.emoji} {stat.name}
                    </span>
                    <span className="text-muted">·</span>
                    <span className="font-semibold text-primary">+{q.xp} XP</span>
                  </p>
                </div>

                {/* Edit (challenge quests show their challenge instead: they can't be edited) */}
                {q.challenge ? (
                  <span
                    className="shrink-0 rounded-lg border border-border bg-surface-2/60 px-2 py-1 text-base"
                    title={`Part of ${q.challenge.title}`}
                    aria-label={`Part of ${q.challenge.title}`}
                  >
                    {q.challenge.emoji}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setForm({ quest: q })}
                    className="rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-text cursor-pointer"
                    aria-label={`Edit ${q.title}`}
                  >
                    <Icon name="pencil" className="h-4 w-4" />
                  </button>
                )}

                {/* Floating "+20 XP" */}
                {floats[q.id] && (
                  <span className="pointer-events-none absolute left-12 top-0 animate-xp-float whitespace-nowrap rounded-lg bg-surface-2 px-2 py-0.5 text-sm font-extrabold text-primary shadow-glow">
                    {floats[q.id]}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {/* ---------- Pop-ups ---------- */}
      {form && (
        <QuestForm
          quest={form.quest}
          onClose={() => setForm(null)}
          onSaved={(saved) => {
            setQuests((qs) => {
              const list = qs ?? [];
              return list.some((q) => q.id === saved.id) ? list.map((q) => (q.id === saved.id ? saved : q)) : [...list, saved];
            });
            setForm(null);
          }}
          onDeleted={(id) => {
            setQuests((qs) => (qs ?? []).filter((q) => q.id !== id));
            setForm(null);
          }}
        />
      )}

      {levelUp && <LevelUp level={levelUp.level} previousLevel={levelUp.previous} onDone={closeLevelUp} />}
    </section>
  );
}
