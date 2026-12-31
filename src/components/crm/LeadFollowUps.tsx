import { useState } from "react";
import { Button } from "@heroui/react";
import { AlarmClock, Check, RotateCcw, Trash2 } from "lucide-react";
import { crmApi, type CrmMeta, type FollowUp, type Lead } from "../../api/crm.ts";
import { errorMessage } from "../../api/http.ts";
import SelectInput from "../ui/SelectInput.tsx";
import { followUpWhen } from "./lead-labels.ts";

const INPUT = "h-9 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink";

/** "YYYY-MM-DDTHH:mm" in the browser's time, for a datetime-local input. */
function localValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function at(daysAhead: number, hour: number): Date {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  date.setHours(hour, 0, 0, 0);
  return date;
}

const QUICK: { label: string; when: () => Date }[] = [
  { label: "In 1 hour", when: () => new Date(Date.now() + 60 * 60 * 1000) },
  { label: "Tomorrow 10 am", when: () => at(1, 10) },
  { label: "In 3 days", when: () => at(3, 10) },
  { label: "Next week", when: () => at(7, 10) },
];

type Props = { lead: Lead; followUps: FollowUp[]; meta: CrmMeta; onChanged: () => void };

/** Plan the next step on a lead, tick it off when done, and see what is overdue. */
export default function LeadFollowUps({ lead, followUps, meta, onChanged }: Props) {
  const manager = meta.role !== "STAFF";
  const [adding, setAdding] = useState(false);
  const [due, setDue] = useState(() => localValue(at(1, 10)));
  const [note, setNote] = useState("");
  const [assigneeId, setAssigneeId] = useState(lead.owner?.id ?? meta.me.id);
  const [finishing, setFinishing] = useState<string | null>(null);
  const [outcome, setOutcome] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const open = followUps.filter((item) => !item.doneAt);
  const done = followUps.filter((item) => item.doneAt);

  async function run(name: string, action: () => Promise<unknown>) {
    setBusy(name);
    setError(null);
    try {
      await action();
      onChanged();
      return true;
    } catch (err) {
      setError(errorMessage(err));
      return false;
    } finally {
      setBusy(null);
    }
  }

  async function add() {
    if (!due) return setError("Pick a date and time.");
    if (!note.trim()) return setError("Write what to do.");
    const ok = await run("add", () => crmApi.addFollowUp(lead.id, { dueAt: new Date(due).toISOString(), note: note.trim(), ...(manager ? { assigneeId } : {}) }));
    if (ok) {
      setAdding(false);
      setNote("");
      setDue(localValue(at(1, 10)));
    }
  }

  async function finish(id: string) {
    const ok = await run(`done-${id}`, () => crmApi.updateFollowUp(id, { done: true, outcome: outcome.trim() || null }));
    if (ok) {
      setFinishing(null);
      setOutcome("");
    }
  }

  return (
    <section className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-medium uppercase tracking-wide text-ink-muted">Follow-ups</h3>
        {!adding && (
          <Button size="sm" variant="secondary" onPress={() => setAdding(true)}>
            <AlarmClock className="size-4" aria-hidden /> Plan follow-up
          </Button>
        )}
      </div>
      {error && <p className="text-sm text-rose-700">{error}</p>}

      {adding && (
        <div className="space-y-3 rounded-xl border border-brand/25 bg-brand-soft/40 p-3">
          <div className="flex flex-wrap gap-1.5">
            {QUICK.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => setDue(localValue(item.when()))}
                className="rounded-full border border-line bg-surface px-2.5 py-1 text-xs text-ink-body hover:bg-canvas"
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className={`grid gap-3 ${manager ? "sm:grid-cols-2" : ""}`}>
            <label className="text-sm">
              <span className="mb-1 block font-medium text-ink">When</span>
              <input type="datetime-local" value={due} onChange={(event) => setDue(event.target.value)} className={INPUT} />
            </label>
            {manager && (
              <SelectInput
                label="Who does it"
                value={assigneeId}
                onChange={setAssigneeId}
                options={meta.people.map((person) => ({ value: person.id, label: person.id === meta.me.id ? `${person.fullName} (me)` : person.fullName }))}
              />
            )}
          </div>
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-ink">What to do</span>
            <input value={note} onChange={(event) => setNote(event.target.value)} maxLength={500} placeholder="e.g. Call to confirm the quotation" className={INPUT} />
          </label>
          <div className="flex gap-2">
            <Button size="sm" isPending={busy === "add"} onPress={add}>
              Save follow-up
            </Button>
            <Button size="sm" variant="secondary" onPress={() => setAdding(false)}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {open.length === 0 && !adding && <p className="text-sm text-ink-muted">Nothing planned. Plan the next call or meeting so it isn't forgotten.</p>}

      <ul className="space-y-2">
        {open.map((item) => (
          <li key={item.id} className={`rounded-xl border p-3 ${item.overdue ? "border-rose-200 bg-rose-50/60" : "border-line bg-surface"}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className={`text-sm font-medium ${item.overdue ? "text-rose-700" : "text-ink"}`}>
                  {followUpWhen(item.dueAt)}
                  {item.overdue && <span className="ml-2 rounded-full bg-rose-100 px-2 py-0.5 text-xs">Overdue</span>}
                </div>
                <div className="mt-0.5 text-sm text-ink-body">{item.note}</div>
                <div className="mt-0.5 text-xs text-ink-muted">{item.assignee ? `For ${item.assignee.id === meta.me.id ? "me" : item.assignee.fullName}` : "Nobody"}</div>
              </div>
              <div className="flex shrink-0 gap-1">
                <Button size="sm" variant="secondary" onPress={() => { setFinishing(item.id); setOutcome(""); }}>
                  <Check className="size-4" aria-hidden /> Done
                </Button>
                <Button size="sm" variant="ghost" isIconOnly aria-label="Remove follow-up" isPending={busy === `remove-${item.id}`} onPress={() => run(`remove-${item.id}`, () => crmApi.removeFollowUp(item.id))}>
                  <Trash2 className="size-4" aria-hidden />
                </Button>
              </div>
            </div>
            {finishing === item.id && (
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <input autoFocus value={outcome} onChange={(event) => setOutcome(event.target.value)} maxLength={1000} placeholder="What came of it? (optional)" className={INPUT} />
                <div className="flex gap-2">
                  <Button size="sm" isPending={busy === `done-${item.id}`} onPress={() => finish(item.id)}>
                    Mark done
                  </Button>
                  <Button size="sm" variant="secondary" onPress={() => setFinishing(null)}>
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>

      {done.length > 0 && (
        <details className="text-sm">
          <summary className="cursor-pointer text-ink-muted">Done ({done.length})</summary>
          <ul className="mt-2 space-y-1.5">
            {done.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-3 rounded-lg bg-canvas px-3 py-2">
                <div className="min-w-0 text-ink-body">
                  <span className="text-ink-muted line-through">{item.note}</span>
                  {item.outcome && <span> → {item.outcome}</span>}
                  <div className="text-xs text-ink-muted">Done {followUpWhen(item.doneAt!)}</div>
                </div>
                <Button size="sm" variant="ghost" isIconOnly aria-label="Open again" isPending={busy === `reopen-${item.id}`} onPress={() => run(`reopen-${item.id}`, () => crmApi.updateFollowUp(item.id, { done: false }))}>
                  <RotateCcw className="size-4" aria-hidden />
                </Button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
