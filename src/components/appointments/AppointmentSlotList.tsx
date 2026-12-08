import { useState } from "react";
import { Button } from "@heroui/react";
import { X } from "lucide-react";
import { appointmentSlotsApi, type AppointmentSlot } from "../../api/appointments.ts";
import { errorMessage } from "../../api/http.ts";
import FormAlert from "../ui/FormAlert.tsx";
import { formatDay, formatTime } from "./appointment-dates.ts";

function byDay(slots: AppointmentSlot[]): [string, AppointmentSlot[]][] {
  const days = new Map<string, AppointmentSlot[]>();
  for (const slot of slots) days.set(slot.date, [...(days.get(slot.date) ?? []), slot]);
  return [...days.entries()];
}

/** Upcoming slots by day: change how many people each takes, delete one slot or a whole day. */
export default function AppointmentSlotList({
  websiteId,
  slots,
  loading,
  onChanged,
}: {
  websiteId: string;
  slots: AppointmentSlot[];
  loading: boolean;
  onChanged: () => void;
}) {
  const api = appointmentSlotsApi(websiteId);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setError(null);
    try {
      await action();
      onChanged();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  function saveCapacity(slot: AppointmentSlot, raw: string) {
    const capacity = Math.round(Number(raw));
    if (!capacity || capacity === slot.capacity) return;
    void run(() => api.setCapacity(slot.id, capacity));
  }

  /** Deletes slots; ones people have booked are kept (cancel those bookings first). */
  function removeSlots(ids: string[]) {
    void run(async () => {
      const result = await api.remove(ids);
      if (result.skippedBooked) {
        window.alert(`${result.skippedBooked} booked ${result.skippedBooked === 1 ? "slot was" : "slots were"} kept. Cancel those bookings in Bookings first.`);
      }
    });
  }

  function removeDay(date: string, daySlots: AppointmentSlot[]) {
    if (!window.confirm(`Delete all ${daySlots.length} slots on ${formatDay(date)}?`)) return;
    removeSlots(daySlots.map((slot) => slot.id));
  }

  return (
    <section className="rounded-xl border border-line bg-surface p-6">
      <div className="max-w-2xl">
        <h2 className="text-base font-semibold text-ink">Upcoming slots</h2>
        <p className="mt-1 text-sm text-ink-body">The next 60 days. Change the number to let more or fewer people book a slot.</p>
      </div>
      {error && (
        <div className="mt-4 max-w-2xl">
          <FormAlert status="danger">{error}</FormAlert>
        </div>
      )}
      {loading ? (
        <p className="mt-4 text-sm text-ink-muted">Loading slots…</p>
      ) : slots.length === 0 ? (
        <p className="mt-4 text-sm text-ink-body">No upcoming slots yet. Add some above.</p>
      ) : (
        <div className="mt-5 space-y-5">
          {byDay(slots).map(([date, daySlots]) => (
            <div key={date}>
              <div className="flex items-center justify-between gap-3 border-b border-line pb-2">
                <h3 className="text-sm font-semibold text-ink">
                  {formatDay(date)} <span className="font-normal text-ink-muted">· {daySlots.length} {daySlots.length === 1 ? "slot" : "slots"}</span>
                </h3>
                <Button size="sm" variant="ghost" isDisabled={busy} onPress={() => removeDay(date, daySlots)}>
                  Delete day
                </Button>
              </div>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {daySlots.map((slot) => (
                  <li key={slot.id} className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm">
                    <span className="flex-1 text-ink">
                      {formatTime(slot.startTime)} – {formatTime(slot.endTime)}
                      {slot.booked > 0 && (
                        <span className="ml-2 rounded-full bg-brand/10 px-2 py-0.5 text-xs font-medium text-brand">{slot.booked} booked</span>
                      )}
                    </span>
                    <input
                      type="number"
                      min={Math.max(1, slot.booked)}
                      max={500}
                      aria-label={`People for ${formatTime(slot.startTime)}`}
                      title="People per slot"
                      defaultValue={slot.capacity}
                      key={`${slot.id}-${slot.capacity}`}
                      disabled={busy}
                      onBlur={(e) => saveCapacity(slot, e.target.value)}
                      className="h-8 w-16 rounded-md border border-ed-border bg-surface px-2 text-sm text-ink"
                    />
                    <button
                      type="button"
                      aria-label={`Delete ${formatTime(slot.startTime)} slot`}
                      disabled={busy}
                      onClick={() => removeSlots([slot.id])}
                      className="rounded-md p-1 text-ink-muted hover:bg-danger/10 hover:text-danger"
                    >
                      <X className="size-4" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
