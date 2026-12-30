import { useState } from "react";
import { errorMessage } from "../../api/http.ts";
import { EXTRA_UNIT_LABEL, type ExtraUnit, type RoomExtra, type RoomExtraInput } from "../../api/rooms-pricing.ts";
import CommonModal from "../ui/AppModal.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import { Field, inputClass, isPrice, toPaise, toRupees } from "./RoomPricingParts.tsx";

/** Something charged on top of the rooms: breakfast, extra bed, airport pickup. */
export default function RoomExtraDialog({ extra, onSave, onClose }: { extra: RoomExtra | null; onSave: (input: RoomExtraInput) => Promise<void>; onClose: () => void }) {
  const [name, setName] = useState(extra?.name ?? "");
  const [description, setDescription] = useState(extra?.description ?? "");
  const [price, setPrice] = useState(toRupees(extra?.pricePaise ?? 0));
  const [per, setPer] = useState<ExtraUnit>(extra?.per ?? "NIGHT");
  const [optional, setOptional] = useState(extra?.optional ?? true);
  const [active, setActive] = useState(extra?.active ?? true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!name.trim()) return setError("Give it a name, e.g. Breakfast.");
    if (!isPrice(price) || Number(price) < 1) return setError("Enter the price.");
    setSaving(true);
    setError(null);
    try {
      await onSave({ name: name.trim(), description: description.trim() || null, pricePaise: toPaise(price), per, optional, active });
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  return (
    <CommonModal
      isOpen
      onClose={onClose}
      title={extra ? `Edit ${extra.name}` : "Add an extra charge"}
      primaryAction={{ label: extra ? "Save" : "Add charge", onPress: save, isPending: saving, isDisabled: saving }}
      secondaryAction={{ label: "Cancel", onPress: onClose }}
    >
      <div className="space-y-4">
        {error && <FormAlert status="danger">{error}</FormAlert>}
        <Field label="Name">
          <input className={inputClass} value={name} onChange={(event) => setName(event.target.value)} placeholder="Breakfast" maxLength={120} autoFocus />
        </Field>
        <Field label="Description" hint="Optional, shown to guests.">
          <input className={inputClass} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Buffet, 7 to 10 am" maxLength={300} />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Price, ₹">
            <input className={inputClass} inputMode="decimal" value={price} onChange={(event) => setPrice(event.target.value)} />
          </Field>
          <Field label="Charged">
            <select className={inputClass} value={per} onChange={(event) => setPer(event.target.value as ExtraUnit)}>
              {(Object.keys(EXTRA_UNIT_LABEL) as ExtraUnit[]).map((unit) => (
                <option key={unit} value={unit}>
                  {EXTRA_UNIT_LABEL[unit]}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <fieldset className="space-y-1.5">
          <legend className="text-sm font-medium text-ink">Who pays it</legend>
          <label className="flex items-center gap-2 text-sm">
            <input type="radio" checked={optional} onChange={() => setOptional(true)} /> Guests who tick it when booking
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="radio" checked={!optional} onChange={() => setOptional(false)} /> Every booking (always added)
          </label>
        </fieldset>
        <label className="flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" checked={active} onChange={(event) => setActive(event.target.checked)} /> In use
        </label>
      </div>
    </CommonModal>
  );
}
