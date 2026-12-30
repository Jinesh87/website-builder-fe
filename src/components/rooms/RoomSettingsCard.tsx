import { useState, type FormEvent } from "react";
import { Button } from "@heroui/react";
import { errorMessage } from "../../api/http.ts";
import type { PaymentMode, RoomSettings, RoomsApi } from "../../api/rooms.ts";
import FormAlert from "../ui/FormAlert.tsx";
import SelectInput from "../ui/SelectInput.tsx";
import TextAreaInput from "../ui/TextAreaInput.tsx";
import TextInput from "../ui/TextInput.tsx";

const MODE_OPTIONS: { value: PaymentMode; label: string }[] = [
  { value: "FULL", label: "Full amount when booking" },
  { value: "ADVANCE", label: "Advance only, rest later" },
  { value: "CHOICE", label: "Guest chooses advance or full" },
];

type Form = { paymentMode: PaymentMode; advance: string; tax: string; checkInTime: string; checkOutTime: string; maxNights: string; advanceDays: string; policy: string; notifyEmail: string };

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const whole = (value: string, min: number, max: number) => /^\d+$/.test(value.trim()) && Number(value) >= min && Number(value) <= max;

/** Hotel rules for online booking: tax, check-in and check-out times, how long and how far ahead, policy text. */
export default function RoomSettingsCard({ api, settings, onSaved }: { api: RoomsApi; settings: RoomSettings; onSaved: (settings: RoomSettings) => void }) {
  const [form, setForm] = useState<Form>({
    paymentMode: settings.paymentMode,
    advance: String(settings.advanceBps / 100),
    tax: String(settings.taxBps / 100),
    checkInTime: settings.checkInTime,
    checkOutTime: settings.checkOutTime,
    maxNights: String(settings.maxNights),
    advanceDays: String(settings.advanceDays),
    policy: settings.policy ?? "",
    notifyEmail: settings.notifyEmail ?? "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [feedback, setFeedback] = useState<{ status: "success" | "danger"; message: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const set = (patch: Partial<Form>) => setForm((current) => ({ ...current, ...patch }));

  async function save(event: FormEvent) {
    event.preventDefault();
    const next: typeof errors = {};
    if (!/^\d+(\.\d{1,2})?$/.test(form.tax.trim()) || Number(form.tax) > 50) next.tax = "Enter a percentage from 0 to 50, e.g. 12.";
    if (form.paymentMode !== "FULL" && (!whole(form.advance, 5, 95))) next.advance = "Enter a whole percentage from 5 to 95, e.g. 30.";
    if (!TIME.test(form.checkInTime.trim())) next.checkInTime = "Use 24-hour time, e.g. 12:00.";
    if (!TIME.test(form.checkOutTime.trim())) next.checkOutTime = "Use 24-hour time, e.g. 11:00.";
    if (!whole(form.maxNights, 1, 90)) next.maxNights = "Enter 1 to 90 nights.";
    if (!whole(form.advanceDays, 1, 730)) next.advanceDays = "Enter 1 to 730 days.";
    if (form.notifyEmail.trim() && !/^\S+@\S+\.\S+$/.test(form.notifyEmail.trim())) next.notifyEmail = "Enter a valid email or leave it empty.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    setFeedback(null);
    try {
      const saved = await api.saveSettings({
        paymentMode: form.paymentMode,
        ...(form.paymentMode !== "FULL" ? { advanceBps: Number(form.advance) * 100 } : {}),
        taxBps: Math.round(Number(form.tax) * 100),
        checkInTime: form.checkInTime.trim(),
        checkOutTime: form.checkOutTime.trim(),
        maxNights: Number(form.maxNights),
        advanceDays: Number(form.advanceDays),
        policy: form.policy.trim() || null,
        notifyEmail: form.notifyEmail.trim() || null,
      });
      onSaved(saved);
      setFeedback({ status: "success", message: "Settings saved." });
    } catch (err) {
      setFeedback({ status: "danger", message: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="max-w-3xl space-y-4 rounded-xl border border-line bg-surface p-5">
      {feedback && <FormAlert status={feedback.status}>{feedback.message}</FormAlert>}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <SelectInput
            label="Payment when booking"
            value={form.paymentMode}
            onChange={(paymentMode) => set({ paymentMode })}
            options={MODE_OPTIONS}
          />
          <p className="mt-1 text-xs text-ink-muted">
            {form.paymentMode === "FULL"
              ? "Guests pay the whole stay online."
              : "Guests pay the advance online. They pay the rest from the link in their email, or at the hotel."}
          </p>
        </div>
        {form.paymentMode !== "FULL" && (
          <TextInput name="advance" label="Advance %" description="Of the total, rounded up to the rupee" value={form.advance} onChange={(advance) => set({ advance })} error={errors.advance} />
        )}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <TextInput name="tax" label="Tax %" description="Added to the room price" value={form.tax} onChange={(tax) => set({ tax })} error={errors.tax} />
        <TextInput name="checkInTime" label="Check-in time" placeholder="12:00" value={form.checkInTime} onChange={(checkInTime) => set({ checkInTime })} error={errors.checkInTime} />
        <TextInput name="checkOutTime" label="Check-out time" placeholder="11:00" value={form.checkOutTime} onChange={(checkOutTime) => set({ checkOutTime })} error={errors.checkOutTime} />
        <TextInput name="maxNights" label="Longest stay (nights)" value={form.maxNights} onChange={(maxNights) => set({ maxNights })} error={errors.maxNights} />
        <TextInput name="advanceDays" label="Book up to (days ahead)" value={form.advanceDays} onChange={(advanceDays) => set({ advanceDays })} error={errors.advanceDays} />
        <TextInput
          name="notifyEmail"
          type="email"
          label="Email for new bookings"
          description="Optional, besides your bell"
          value={form.notifyEmail}
          onChange={(notifyEmail) => set({ notifyEmail })}
          error={errors.notifyEmail}
        />
      </div>
      <TextAreaInput
        name="policy"
        label="Booking policy"
        rows={4}
        placeholder="e.g. ID proof needed at check-in. Cancellation: call the front desk."
        value={form.policy}
        onChange={(policy) => set({ policy })}
      />
      <Button type="submit" isPending={saving} isDisabled={saving}>
        Save settings
      </Button>
    </form>
  );
}
