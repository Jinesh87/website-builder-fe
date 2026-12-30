import { useState } from "react";
import { errorMessage } from "../../api/http.ts";
import type { RoomType } from "../../api/rooms.ts";
import type { RoomRate, RoomRateInput } from "../../api/rooms-pricing.ts";
import CommonModal from "../ui/AppModal.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import { Field, inputClass, isPrice, RoomTypePicker, toPaise, toRupees, WEEKDAYS } from "./RoomPricingParts.tsx";

/** A price for chosen nights: a season, a festival, or weekends. */
export default function RoomRateDialog({ rate, rooms, onSave, onClose }: { rate: RoomRate | null; rooms: RoomType[]; onSave: (input: RoomRateInput) => Promise<void>; onClose: () => void }) {
  const [name, setName] = useState(rate?.name ?? "");
  const [roomTypeIds, setRoomTypeIds] = useState(rate?.roomTypeIds ?? []);
  const [from, setFrom] = useState(rate?.from ?? "");
  const [to, setTo] = useState(rate?.to ?? "");
  const [weekdays, setWeekdays] = useState<number[]>(rate?.weekdays ?? []);
  const [single, setSingle] = useState(toRupees(rate?.singlePaise ?? 0));
  const [double, setDouble] = useState(toRupees(rate?.doublePaise ?? 0));
  const [active, setActive] = useState(rate?.active ?? true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!name.trim()) return setError("Give it a name, e.g. Christmas season or Weekends.");
    if (!from || !to) return setError("Choose the first and last night.");
    if (to < from) return setError("The last night can't be before the first.");
    if (!isPrice(single) || !isPrice(double)) return setError("Enter both prices per night.");
    setSaving(true);
    setError(null);
    try {
      await onSave({ name: name.trim(), roomTypeIds, from, to, weekdays, singlePaise: toPaise(single), doublePaise: toPaise(double), active });
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  return (
    <CommonModal
      isOpen
      onClose={onClose}
      size="lg"
      title={rate ? `Edit ${rate.name}` : "Add a date price"}
      subtitle="These nights are charged this price instead of the room type's own."
      primaryAction={{ label: rate ? "Save" : "Add price", onPress: save, isPending: saving, isDisabled: saving }}
      secondaryAction={{ label: "Cancel", onPress: onClose }}
    >
      <div className="space-y-4">
        {error && <FormAlert status="danger">{error}</FormAlert>}
        <Field label="Name">
          <input className={inputClass} value={name} onChange={(event) => setName(event.target.value)} placeholder="Christmas season" maxLength={120} autoFocus />
        </Field>
        <RoomTypePicker rooms={rooms} value={roomTypeIds} onChange={setRoomTypeIds} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="First night">
            <input type="date" className={inputClass} value={from} onChange={(event) => setFrom(event.target.value)} />
          </Field>
          <Field label="Last night">
            <input type="date" className={inputClass} value={to} min={from} onChange={(event) => setTo(event.target.value)} />
          </Field>
        </div>
        <div>
          <p className="text-sm font-medium text-ink">Days</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {WEEKDAYS.map((label, index) => {
              const on = weekdays.includes(index);
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setWeekdays(on ? weekdays.filter((day) => day !== index) : [...weekdays, index])}
                  className={`w-12 rounded-lg border py-1 text-sm transition ${on ? "border-primary bg-primary text-white" : "border-line bg-surface text-ink hover:border-primary"}`}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <p className="mt-1 text-xs text-ink-muted">{weekdays.length ? "Only these days of the week, within the dates." : "Every night between the dates. Pick days for weekend prices."}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Single, ₹ / night" hint="One guest">
            <input className={inputClass} inputMode="decimal" value={single} onChange={(event) => setSingle(event.target.value)} />
          </Field>
          <Field label="Double, ₹ / night" hint="Two guests">
            <input className={inputClass} inputMode="decimal" value={double} onChange={(event) => setDouble(event.target.value)} />
          </Field>
        </div>
        <label className="flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" checked={active} onChange={(event) => setActive(event.target.checked)} /> In use
        </label>
        <p className="text-xs text-ink-muted">When two date prices cover the same night, the one with the shorter dates is used, so "Christmas week" wins over "December".</p>
      </div>
    </CommonModal>
  );
}
