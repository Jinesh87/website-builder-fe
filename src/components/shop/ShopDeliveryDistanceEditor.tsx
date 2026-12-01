import { useState } from "react";
import { Button } from "@heroui/react";
import { CheckCircle2, Crosshair, Hash, Plus, Trash2 } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import { shopDeliveryApi } from "../../api/shop-delivery.ts";
import { formatPaise } from "../../api/wallet.ts";
import { distanceFeePaise, distanceInputOf, newBandKey, roadKm, type DistanceDraft } from "./delivery-distance.ts";
import { ChoiceCard, DeliveryCard, deliveryField, MoneyInput } from "./delivery-ui.tsx";
import ShopLocationMap from "./ShopLocationMap.tsx";

const PIN = /^\d{6}$/;

type CheckResult = { tone: "good" | "bad" | "info"; text: string };

/** Delivery tab, "charge by distance": the shop's location, how shoppers are located, and the prices. */
export default function ShopDeliveryDistanceEditor({
  websiteId,
  draft,
  disabled,
  onChange,
}: {
  websiteId: string;
  draft: DistanceDraft;
  disabled: boolean;
  onChange: (patch: Partial<DistanceDraft>) => void;
}) {
  const [shopPin, setShopPin] = useState("");
  const [shopPinNote, setShopPinNote] = useState<string | null>(null);
  const [checkPin, setCheckPin] = useState("");
  const [checkResult, setCheckResult] = useState<CheckResult | null>(null);
  const [busy, setBusy] = useState(false);
  const located = draft.originLat != null && draft.originLng != null;

  async function findShopPin() {
    const pin = shopPin.trim();
    if (!PIN.test(pin)) {
      setShopPinNote("Enter the shop's 6-digit PIN code.");
      return;
    }
    setBusy(true);
    try {
      const found = await shopDeliveryApi.locatePincode(websiteId, pin);
      if (!found) setShopPinNote(`We couldn't find PIN code ${pin}. Tap the map where the shop is instead.`);
      else {
        onChange({ originLat: found.lat, originLng: found.lng });
        setShopPinNote(`Moved to ${found.district}, ${found.state}. PIN code centres are rough, so drag the pin onto the shop.`);
      }
    } catch (err) {
      setShopPinNote(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function check() {
    const pin = checkPin.trim();
    const input = distanceInputOf(draft);
    if (typeof input === "string") {
      setCheckResult({ tone: "info", text: input });
      return;
    }
    if (!PIN.test(pin)) {
      setCheckResult({ tone: "info", text: "Enter a 6-digit PIN code." });
      return;
    }
    setBusy(true);
    try {
      const found = await shopDeliveryApi.locatePincode(websiteId, pin);
      if (!found) {
        setCheckResult({ tone: "bad", text: `PIN code ${pin} isn't in our list.` });
        return;
      }
      const km = roadKm({ lat: input.originLat!, lng: input.originLng! }, found, input.roadFactor);
      const fee = distanceFeePaise(input, km);
      setCheckResult({
        tone: fee == null ? "bad" : "good",
        text: `${pin} · ${found.district}, ${found.state} · about ${km} km → ${
          fee == null ? "too far, no delivery" : fee > 0 ? formatPaise(fee) : "free"
        }`,
      });
    } catch (err) {
      setCheckResult({ tone: "info", text: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  const updateBand = (key: string, patch: { uptoKm?: string; fee?: string }) =>
    onChange({ bands: draft.bands.map((band) => (band.key === key ? { ...band, ...patch } : band)) });

  return (
    <>
      <DeliveryCard
        step={2}
        title="Where orders leave from"
        hint="Distances are measured from this point."
        aside={
          located && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-800">
              <CheckCircle2 size={14} aria-hidden /> Location set
            </span>
          )
        }
      >
        <div className="flex flex-wrap items-center gap-2">
          <input
            aria-label="Shop's PIN code"
            type="text"
            inputMode="numeric"
            maxLength={6}
            placeholder="Shop's PIN code"
            value={shopPin}
            disabled={disabled}
            onChange={(event) => setShopPin(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                void findShopPin();
              }
            }}
            className={`${deliveryField} !w-44`}
          />
          <Button size="sm" variant="outline" isDisabled={disabled || busy} onPress={() => void findShopPin()}>
            Find on map
          </Button>
          {shopPinNote && <span className="text-xs text-ink-muted">{shopPinNote}</span>}
        </div>
        <ShopLocationMap
          lat={draft.originLat}
          lng={draft.originLng}
          disabled={disabled}
          onChange={(originLat, originLng) => onChange({ originLat, originLng })}
        />
        <p className="text-xs text-ink-muted">Drag the pin or tap the map to move it.</p>
      </DeliveryCard>

      <DeliveryCard step={3} title="How we find the shopper's address" hint="Pick one.">
        <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="How we find the shopper's address">
          <ChoiceCard
            name="distance-method"
            checked={draft.locationMethod === "pin"}
            disabled={disabled}
            icon={Crosshair}
            title="Shopper drops a pin"
            badge={{ label: "Most accurate", tone: "good" }}
            text={'Shoppers set a pin on a map (or tap "Use my location") when adding an address. Older addresses ask for a pin before paying.'}
            onSelect={() => onChange({ locationMethod: "pin" })}
          />
          <ChoiceCard
            name="distance-method"
            checked={draft.locationMethod === "pincode"}
            disabled={disabled}
            icon={Hash}
            title="From the PIN code"
            badge={{ label: "Approximate", tone: "warn" }}
            text="Nothing extra for shoppers, but a PIN code's centre can be several km from the house. Use wide bands."
            onSelect={() => onChange({ locationMethod: "pincode" })}
          />
        </div>
      </DeliveryCard>

      <DeliveryCard
        step={4}
        title="Prices"
        hint="Charges include GST."
        aside={
          <div className="inline-flex rounded-lg border border-line p-0.5" role="radiogroup" aria-label="Price type">
            {(
              [
                { kind: "bands", label: "Distance bands" },
                { kind: "perKm", label: "Per km" },
              ] as const
            ).map((option) => (
              <button
                key={option.kind}
                type="button"
                role="radio"
                aria-checked={draft.kind === option.kind}
                disabled={disabled}
                onClick={() => onChange({ kind: option.kind })}
                className={`rounded-md px-3 py-1 text-xs font-medium ${
                  draft.kind === option.kind ? "bg-brand text-white" : "text-ink-muted hover:text-ink"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        }
      >
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,40rem)_minmax(0,1fr)]">
          <div className="grid gap-4">
            {draft.kind === "bands" ? (
              <div className="grid gap-2">
                <div className="grid grid-cols-[5rem_1fr_1fr_2.5rem] gap-2 px-1 text-xs font-medium text-ink-muted">
                  <span>From</span>
                  <span>Up to (km)</span>
                  <span>Charge</span>
                  <span />
                </div>
                {draft.bands.map((band, index) => (
                  <div key={band.key} className="grid grid-cols-[5rem_1fr_1fr_2.5rem] items-center gap-2">
                    <span className="px-1 text-sm text-ink-muted">{index === 0 ? "0 km" : `${draft.bands[index - 1].uptoKm || "?"} km`}</span>
                    <input
                      aria-label={`Band ${index + 1} up to km`}
                      type="number"
                      min={0}
                      step="0.5"
                      value={band.uptoKm}
                      disabled={disabled}
                      onChange={(event) => updateBand(band.key, { uptoKm: event.target.value })}
                      className={deliveryField}
                    />
                    <MoneyInput
                      value={band.fee}
                      placeholder="0 = free"
                      disabled={disabled}
                      onChange={(fee) => updateBand(band.key, { fee })}
                    />
                    <button
                      type="button"
                      aria-label={`Remove band ${index + 1}`}
                      disabled={disabled}
                      onClick={() => onChange({ bands: draft.bands.filter((entry) => entry.key !== band.key) })}
                      className="grid h-10 w-10 place-items-center rounded-lg text-ink-muted hover:bg-canvas hover:text-red-600"
                    >
                      <Trash2 size={16} aria-hidden />
                    </button>
                  </div>
                ))}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    isDisabled={disabled || draft.bands.length >= 20}
                    onPress={() => onChange({ bands: [...draft.bands, { key: newBandKey(), uptoKm: "", fee: "" }] })}
                  >
                    <Plus size={14} aria-hidden /> Add band
                  </Button>
                  <span className="text-xs text-ink-muted">No delivery beyond the last band.</span>
                </div>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-3">
                <label className="grid content-start gap-1 text-sm font-medium text-ink">
                  Base distance (km)
                  <input
                    type="number"
                    min={0}
                    step="0.5"
                    value={draft.baseKm}
                    disabled={disabled}
                    onChange={(event) => onChange({ baseKm: event.target.value })}
                    className={deliveryField}
                  />
                </label>
                <MoneyInput label="Base charge" value={draft.baseFee} disabled={disabled} onChange={(baseFee) => onChange({ baseFee })} />
                <MoneyInput
                  label="Then per km"
                  value={draft.perKmFee}
                  disabled={disabled}
                  onChange={(perKmFee) => onChange({ perKmFee })}
                />
              </div>
            )}

            <div className="grid gap-3 border-t border-line pt-4 sm:grid-cols-2">
              <label className="grid content-start gap-1 text-sm font-medium text-ink">
                Don't deliver beyond (km)
                <input
                  type="number"
                  min={0}
                  step="0.5"
                  placeholder={draft.kind === "bands" ? "The last band" : "No limit"}
                  value={draft.maxKm}
                  disabled={disabled}
                  onChange={(event) => onChange({ maxKm: event.target.value })}
                  className={deliveryField}
                />
              </label>
              <label className="grid content-start gap-1 text-sm font-medium text-ink">
                Road factor
                <input
                  type="number"
                  min={1}
                  max={3}
                  step="0.05"
                  value={draft.roadFactor}
                  disabled={disabled}
                  onChange={(event) => onChange({ roadFactor: event.target.value })}
                  className={deliveryField}
                />
                <span className="text-xs font-normal text-ink-muted">Roads wind: 1.3 counts 10 km on the map as 13 km.</span>
              </label>
            </div>

          </div>
            <div className="grid content-start gap-2 rounded-lg bg-canvas p-4">
              <span className="text-sm font-medium text-ink">Try a PIN code</span>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  aria-label="PIN code to check"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="682001"
                  value={checkPin}
                  onChange={(event) => setCheckPin(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      void check();
                    }
                  }}
                  className={`${deliveryField} !w-36`}
                />
                <Button size="sm" variant="outline" isDisabled={busy} onPress={() => void check()}>
                  Check
                </Button>
                {checkResult && (
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      checkResult.tone === "good"
                        ? "bg-emerald-100 text-emerald-800"
                        : checkResult.tone === "bad"
                          ? "bg-red-100 text-red-800"
                          : "bg-surface text-ink-body"
                    }`}
                  >
                    {checkResult.text}
                  </span>
                )}
              </div>
              <span className="text-xs text-ink-muted">
                Uses the PIN code's centre and the prices above, before saving. Locations: GeoNames (CC BY 4.0).
              </span>
            </div>
        </div>
      </DeliveryCard>
    </>
  );
}
