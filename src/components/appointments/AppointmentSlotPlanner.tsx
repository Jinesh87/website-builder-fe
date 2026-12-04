import { useState, type ReactNode } from "react";
import { Button } from "@heroui/react";
import { appointmentSlotsApi, type AppointmentSlotPlan } from "../../api/appointments.ts";
import { errorMessage } from "../../api/http.ts";
import FormAlert from "../ui/FormAlert.tsx";
import { addDays, istToday, WEEKDAYS } from "./appointment-dates.ts";

const inputClass = "h-10 w-full rounded-lg border border-ed-border bg-surface px-3 text-sm font-normal text-ink";

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-ink">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-muted">{hint}</span>}
    </label>
  );
}

function initialPlan(): AppointmentSlotPlan {
  const today = istToday();
  return {
    from: today,
    to: addDays(today, 6),
    weekdays: [1, 2, 3, 4, 5, 6],
    startTime: "10:00",
    endTime: "18:00",
    lengthMinutes: 30,
    gapMinutes: 0,
    capacity: 1,
  };
}

/** Adds slots: every chosen weekday between two dates, back to back within a daily time window. */
export default function AppointmentSlotPlanner({ websiteId, onCreated }: { websiteId: string; onCreated: () => void }) {
  const [plan, setPlan] = useState<AppointmentSlotPlan>(initialPlan);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const set = <K extends keyof AppointmentSlotPlan>(key: K, value: AppointmentSlotPlan[K]) =>
    setPlan((current) => ({ ...current, [key]: value }));
  const toggleDay = (day: number) =>
    setPlan((current) => ({
      ...current,
      weekdays: current.weekdays.includes(day) ? current.weekdays.filter((d) => d !== day) : [...current.weekdays, day].sort(),
    }));
  const number = (value: string) => (value === "" ? 0 : Math.max(0, Math.round(Number(value) || 0)));

  async function save() {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const result = await appointmentSlotsApi(websiteId).create(plan);
      const notes = [
        result.skippedOverlap > 0 ? `${result.skippedOverlap} left out because they clash with slots you already have` : "",
        result.skippedPast > 0 ? `${result.skippedPast} left out because that time has passed` : "",
      ].filter(Boolean);
      setMessage(
        `${result.created === 0 ? "No new slots added" : `Added ${result.created} ${result.created === 1 ? "slot" : "slots"}`}.` +
          (notes.length ? ` ${notes.join("; ")}.` : ""),
      );
      onCreated();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-xl border border-line bg-surface p-6">
      <div className="max-w-2xl">
        <h2 className="text-base font-semibold text-ink">Add slots</h2>
        <p className="mt-1 text-sm text-ink-body">
          Slots are made back to back between the start and end time on each chosen day. For a single slot, pick one
          day and make the time window as long as the slot. Times are Indian time.
        </p>
      </div>

      <div className="mt-5 grid max-w-3xl gap-4 sm:grid-cols-2">
        <Field label="First day">
          <input type="date" className={inputClass} value={plan.from} min={istToday()} onChange={(e) => set("from", e.target.value)} />
        </Field>
        <Field label="Last day" hint="Up to 92 days at a time.">
          <input type="date" className={inputClass} value={plan.to} min={plan.from} onChange={(e) => set("to", e.target.value)} />
        </Field>
      </div>

      <div className="mt-4">
        <span className="mb-1 block text-sm font-medium text-ink">Days of the week</span>
        <div className="flex flex-wrap gap-2">
          {WEEKDAYS.map((label, day) => {
            const on = plan.weekdays.includes(day);
            return (
              <button
                key={label}
                type="button"
                aria-pressed={on}
                onClick={() => toggleDay(day)}
                className={`h-9 min-w-14 rounded-lg border px-3 text-sm ${on ? "border-ink bg-ink text-surface" : "border-ed-border bg-surface text-ink-body"}`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 grid max-w-3xl gap-4 sm:grid-cols-3">
        <Field label="Start time">
          <input type="time" className={inputClass} value={plan.startTime} onChange={(e) => set("startTime", e.target.value)} />
        </Field>
        <Field label="End time" hint="The last slot ends by this time.">
          <input type="time" className={inputClass} value={plan.endTime} onChange={(e) => set("endTime", e.target.value)} />
        </Field>
        <Field label="Slot length (minutes)">
          <input type="number" min={5} max={720} step={5} className={inputClass} value={plan.lengthMinutes || ""} onChange={(e) => set("lengthMinutes", number(e.target.value))} />
        </Field>
        <Field label="Break between slots (minutes)">
          <input type="number" min={0} max={240} step={5} className={inputClass} value={plan.gapMinutes} onChange={(e) => set("gapMinutes", number(e.target.value))} />
        </Field>
        <Field label="People per slot" hint="How many visitors can book the same slot.">
          <input type="number" min={1} max={500} className={inputClass} value={plan.capacity || ""} onChange={(e) => set("capacity", number(e.target.value))} />
        </Field>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button onPress={save} isDisabled={saving || plan.weekdays.length === 0}>
          {saving ? "Adding…" : "Add slots"}
        </Button>
      </div>
      {(error || message) && (
        <div className="mt-4 max-w-2xl">
          <FormAlert status={error ? "danger" : "success"}>{error ?? message}</FormAlert>
        </div>
      )}
    </section>
  );
}
