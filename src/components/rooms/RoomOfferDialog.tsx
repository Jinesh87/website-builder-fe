import { useState } from "react";
import { errorMessage } from "../../api/http.ts";
import type { RoomType } from "../../api/rooms.ts";
import type { RoomOfferInput, RoomOfferRule } from "../../api/rooms-pricing.ts";
import CommonModal from "../ui/AppModal.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import { Field, inputClass, isPrice, RoomTypePicker, toPaise } from "./RoomPricingParts.tsx";

/** A discount on the room charges: applied by itself, or when the guest types its code. */
export default function RoomOfferDialog({ offer, rooms, onSave, onClose }: { offer: RoomOfferRule | null; rooms: RoomType[]; onSave: (input: RoomOfferInput) => Promise<void>; onClose: () => void }) {
  const [name, setName] = useState(offer?.name ?? "");
  const [withCode, setWithCode] = useState(Boolean(offer?.code));
  const [code, setCode] = useState(offer?.code ?? "");
  const [kind, setKind] = useState<"PERCENT" | "FLAT">(offer?.kind ?? "PERCENT");
  const [amount, setAmount] = useState(offer ? String(offer.value / 100) : "");
  const [minNights, setMinNights] = useState(String(offer?.minNights ?? 1));
  const [roomTypeIds, setRoomTypeIds] = useState(offer?.roomTypeIds ?? []);
  const [stayFrom, setStayFrom] = useState(offer?.stayFrom ?? "");
  const [stayTo, setStayTo] = useState(offer?.stayTo ?? "");
  const [maxUses, setMaxUses] = useState(offer?.maxUses ? String(offer.maxUses) : "");
  const [active, setActive] = useState(offer?.active ?? true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!name.trim()) return setError("Give the offer a name, e.g. Stay 3 nights, save 10%.");
    if (withCode && !/^[A-Za-z0-9_-]{3,30}$/.test(code.trim())) return setError("A code is 3 to 30 letters or numbers, no spaces.");
    if (!isPrice(amount) || Number(amount) <= 0) return setError(kind === "PERCENT" ? "Enter the % off." : "Enter the ₹ off.");
    if (kind === "PERCENT" && Number(amount) > 100) return setError("A percentage can be up to 100.");
    if (!/^\d+$/.test(minNights) || Number(minNights) < 1) return setError("Minimum nights is 1 or more.");
    if (maxUses && (!/^\d+$/.test(maxUses) || Number(maxUses) < 1)) return setError("Leave the limit empty, or enter 1 or more.");
    if (stayFrom && stayTo && stayTo < stayFrom) return setError("The end date can't be before the start date.");
    setSaving(true);
    setError(null);
    try {
      await onSave({
        name: name.trim(),
        code: withCode ? code.trim().toUpperCase() : null,
        kind,
        // Percent in basis points, flat in paise: both are the typed number × 100.
        value: toPaise(amount),
        minNights: Number(minNights),
        roomTypeIds,
        stayFrom: stayFrom || null,
        stayTo: stayTo || null,
        maxUses: maxUses ? Number(maxUses) : null,
        active,
      });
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
      title={offer ? `Edit ${offer.name}` : "Add an offer"}
      subtitle="Taken off the room charges. A booking gets one offer: the best one for the guest."
      primaryAction={{ label: offer ? "Save" : "Add offer", onPress: save, isPending: saving, isDisabled: saving }}
      secondaryAction={{ label: "Cancel", onPress: onClose }}
    >
      <div className="space-y-4">
        {error && <FormAlert status="danger">{error}</FormAlert>}
        <Field label="Name" hint="Guests see this on their bill.">
          <input className={inputClass} value={name} onChange={(event) => setName(event.target.value)} placeholder="Stay 3 nights, save 10%" maxLength={120} autoFocus />
        </Field>
        <fieldset className="space-y-1.5">
          <legend className="text-sm font-medium text-ink">How it applies</legend>
          <label className="flex items-center gap-2 text-sm">
            <input type="radio" checked={!withCode} onChange={() => setWithCode(false)} /> By itself, when the stay fits
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="radio" checked={withCode} onChange={() => setWithCode(true)} /> Only with a code the guest types
          </label>
          {withCode && <input className={`${inputClass} max-w-xs uppercase`} value={code} onChange={(event) => setCode(event.target.value)} placeholder="WELCOME10" maxLength={30} aria-label="Offer code" />}
        </fieldset>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Discount">
            <div className="flex gap-2">
              <select className={`${inputClass} w-24`} value={kind} onChange={(event) => setKind(event.target.value as "PERCENT" | "FLAT")} aria-label="Discount type">
                <option value="PERCENT">% off</option>
                <option value="FLAT">₹ off</option>
              </select>
              <input className={inputClass} inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder={kind === "PERCENT" ? "10" : "500"} aria-label="Amount" />
            </div>
          </Field>
          <Field label="Minimum nights">
            <input className={inputClass} inputMode="numeric" value={minNights} onChange={(event) => setMinNights(event.target.value)} />
          </Field>
        </div>
        <RoomTypePicker rooms={rooms} value={roomTypeIds} onChange={setRoomTypeIds} label="On which room types" />
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Check-in from" hint="Optional">
            <input type="date" className={inputClass} value={stayFrom} onChange={(event) => setStayFrom(event.target.value)} />
          </Field>
          <Field label="Check-in until" hint="Optional">
            <input type="date" className={inputClass} value={stayTo} min={stayFrom} onChange={(event) => setStayTo(event.target.value)} />
          </Field>
          <Field label="Use limit" hint={offer ? `Used ${offer.used} times` : "Empty = no limit"}>
            <input className={inputClass} inputMode="numeric" value={maxUses} onChange={(event) => setMaxUses(event.target.value)} placeholder="No limit" />
          </Field>
        </div>
        <label className="flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" checked={active} onChange={(event) => setActive(event.target.checked)} /> In use
        </label>
      </div>
    </CommonModal>
  );
}
