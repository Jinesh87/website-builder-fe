import { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Spinner } from "@heroui/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { crmApi, type CrmMeta, type FollowUpWithLead } from "../../api/crm.ts";
import { errorMessage } from "../../api/http.ts";
import FormAlert from "../ui/FormAlert.tsx";
import SelectInput from "../ui/SelectInput.tsx";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const EVERYONE = "ALL";
/** Shown per day before "+N more". */
const PER_DAY = 4;

const pad = (n: number) => String(n).padStart(2, "0");
const dayKey = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** Monday-first weeks covering the whole month. */
function monthGrid(month: Date): Date[] {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const start = new Date(first);
  start.setDate(1 - ((first.getDay() + 6) % 7));
  const last = new Date(month.getFullYear(), month.getMonth() + 1, 0);
  const days: Date[] = [];
  for (const day = new Date(start); day <= last || days.length % 7 !== 0; day.setDate(day.getDate() + 1)) days.push(new Date(day));
  return days;
}

function tone(item: FollowUpWithLead): string {
  if (item.doneAt) return "bg-canvas text-ink-muted line-through";
  if (item.overdue) return "bg-rose-50 text-rose-700 border-rose-200";
  return "bg-brand-soft text-brand border-brand/20";
}

type Props = { meta: CrmMeta; onOpen: (leadId: string) => void; refreshKey: number };

/** Month view of follow-ups. Red: overdue. Struck out: done. Click one to open its lead. */
export default function FollowUpCalendar({ meta, onOpen, refreshKey }: Props) {
  const manager = meta.role !== "STAFF";
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [assignee, setAssignee] = useState<string>(manager ? EVERYONE : "me");
  const [items, setItems] = useState<FollowUpWithLead[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const days = useMemo(() => monthGrid(month), [month]);

  const load = useCallback(() => {
    setItems(null);
    crmApi
      .followUpsInRange(dayKey(days[0]), dayKey(days[days.length - 1]), assignee === EVERYONE ? undefined : assignee)
      .then((data) => {
        setItems(data);
        setError(null);
      })
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [days, assignee]);
  useEffect(load, [load, refreshKey]);

  const byDay = useMemo(() => {
    const map = new Map<string, FollowUpWithLead[]>();
    for (const item of items ?? []) {
      const key = dayKey(new Date(item.dueAt));
      map.set(key, [...(map.get(key) ?? []), item]);
    }
    return map;
  }, [items]);

  const today = dayKey(new Date());
  const shift = (months: number) => setMonth((current) => new Date(current.getFullYear(), current.getMonth() + months, 1));

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="secondary" isIconOnly aria-label="Previous month" onPress={() => shift(-1)}>
          <ChevronLeft className="size-4" aria-hidden />
        </Button>
        <Button size="sm" variant="secondary" isIconOnly aria-label="Next month" onPress={() => shift(1)}>
          <ChevronRight className="size-4" aria-hidden />
        </Button>
        <h2 className="text-lg font-semibold text-ink">{month.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</h2>
        <Button size="sm" variant="ghost" onPress={() => setMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1))}>
          Today
        </Button>
        {items === null && !error && <Spinner size="sm" />}
        {manager && (
          <SelectInput
            ariaLabel="Whose follow-ups"
            value={assignee}
            onChange={setAssignee}
            options={[
              { value: EVERYONE, label: "Everyone's follow-ups" },
              { value: "me", label: "My follow-ups" },
              ...meta.people.filter((person) => person.id !== meta.me.id).map((person) => ({ value: person.id, label: person.fullName })),
            ]}
            className="ml-auto min-w-52"
          />
        )}
      </div>
      {error && <FormAlert status="danger">{error}</FormAlert>}

      <div className="overflow-hidden rounded-xl border border-line bg-surface">
        <div className="grid grid-cols-7 border-b border-line bg-canvas/60">
          {WEEKDAYS.map((day) => (
            <div key={day} className="px-2 py-2 text-xs font-medium uppercase tracking-wide text-ink-muted">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {days.map((day) => {
            const key = dayKey(day);
            const list = byDay.get(key) ?? [];
            const showAll = expanded === key;
            const shown = showAll ? list : list.slice(0, PER_DAY);
            const inMonth = day.getMonth() === month.getMonth();
            return (
              <div key={key} className={`min-h-28 border-b border-r border-line p-1.5 [&:nth-child(7n)]:border-r-0 ${inMonth ? "" : "bg-canvas/40"}`}>
                <div className={`mb-1 text-xs ${key === today ? "inline-grid size-6 place-items-center rounded-full bg-brand font-semibold text-white" : inMonth ? "text-ink-body" : "text-ink-muted"}`}>
                  {day.getDate()}
                </div>
                <ul className="space-y-1">
                  {shown.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => onOpen(item.lead.id)}
                        title={`${item.lead.name}: ${item.note}${item.assignee ? ` (${item.assignee.fullName})` : ""}`}
                        className={`block w-full truncate rounded border px-1.5 py-0.5 text-left text-xs ${tone(item)}`}
                      >
                        <span className="font-medium">{new Date(item.dueAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}</span> {item.lead.name}
                      </button>
                    </li>
                  ))}
                </ul>
                {list.length > PER_DAY && (
                  <button type="button" onClick={() => setExpanded(showAll ? null : key)} className="mt-1 text-xs text-brand hover:underline">
                    {showAll ? "Show less" : `+${list.length - PER_DAY} more`}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
