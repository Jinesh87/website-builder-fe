import { useEffect, useState } from "react";
import { Label, Switch } from "@heroui/react";
import { appointmentBookingsApi, type BookingRules } from "../../api/appointment-bookings.ts";
import { errorMessage } from "../../api/http.ts";
import FormAlert from "../ui/FormAlert.tsx";

const REMINDER_OPTIONS = [0, 2, 6, 12, 24, 48, 72];
const CUTOFF_OPTIONS = [0, 1, 2, 4, 12, 24, 48];
const hours = (n: number) => (n === 1 ? "1 hour" : `${n} hours`);

/** Website → Appointments → Settings: approval, reminder email and how late visitors may change a booking. */
export default function AppointmentRules({ websiteId }: { websiteId: string }) {
  const [rules, setRules] = useState<BookingRules | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    appointmentBookingsApi(websiteId).rules().then(setRules, (err: unknown) => setError(errorMessage(err)));
  }, [websiteId]);

  async function save(change: Partial<BookingRules>) {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      setRules(await appointmentBookingsApi(websiteId).saveRules(change));
      setSaved(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (!rules) return error ? <FormAlert status="danger">{error}</FormAlert> : <p className="text-sm text-ink-muted">Loading settings…</p>;

  const select = "mt-1 h-9 rounded-lg border border-line bg-surface px-2 text-sm text-ink";
  return (
    <section className="rounded-xl border border-line bg-surface p-6">
      <h2 className="text-base font-semibold text-ink">Booking settings</h2>
      <div className="mt-5 max-w-2xl space-y-6">
        <div>
          <Switch isSelected={rules.autoConfirm} isDisabled={saving} onChange={(on: boolean) => void save({ autoConfirm: on })}>
            <Switch.Content>
              <Switch.Control>
                <Switch.Thumb />
              </Switch.Control>
              <Label className="text-sm font-medium text-ink">Confirm bookings automatically</Label>
            </Switch.Content>
          </Switch>
          <p className="mt-1 text-xs text-ink-muted">
            {rules.autoConfirm
              ? "New bookings are confirmed at once and the visitor gets a confirmation email."
              : "New bookings wait as Pending until you approve them in Bookings. The visitor gets an email when you approve."}
          </p>
        </div>
        <label className="block text-sm font-medium text-ink">
          Reminder email
          <select className={`${select} block`} value={rules.reminderHours} disabled={saving} onChange={(e) => void save({ reminderHours: Number(e.target.value) })}>
            {REMINDER_OPTIONS.map((n) => <option key={n} value={n}>{n === 0 ? "Don't send a reminder" : `${hours(n)} before`}</option>)}
          </select>
          <span className="mt-1 block text-xs font-normal text-ink-muted">Sent to confirmed bookings only.</span>
        </label>
        <label className="block text-sm font-medium text-ink">
          Visitors can cancel or reschedule
          <select className={`${select} block`} value={rules.changeCutoffHours} disabled={saving} onChange={(e) => void save({ changeCutoffHours: Number(e.target.value) })}>
            {CUTOFF_OPTIONS.map((n) => <option key={n} value={n}>{n === 0 ? "Until the appointment starts" : `Until ${hours(n)} before`}</option>)}
          </select>
        </label>
        {error && <FormAlert status="danger">{error}</FormAlert>}
        {saved && !error && <p className="text-xs text-green-700">Saved.</p>}
      </div>
    </section>
  );
}
