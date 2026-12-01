import { Label, Switch } from "@heroui/react";
import { MapPinned, Route, Truck } from "lucide-react";
import { ChoiceCard, DeliveryCard, deliveryField, MoneyInput } from "./delivery-ui.tsx";

/** The Delivery tab's cards that every mode shares: the mode picker, free delivery, and the invoice line. */

export type DeliveryMode = "flat" | "zones" | "distance";

const MODES = [
  { mode: "flat", icon: Truck, title: "Same charge everywhere", text: "One delivery charge for every address." },
  { mode: "zones", icon: MapPinned, title: "Charge by area", text: "Your own charge for chosen PIN codes or states." },
  { mode: "distance", icon: Route, title: "Charge by distance", text: "Priced by km from the shop. No PIN code lists." },
] as const;

/** "Charge by area" is hidden for now; a shop already using it still sees it so its settings stay editable. */
const SHOW_AREA_PRICING = false;

export function DeliveryModeCard({ mode, onChange }: { mode: DeliveryMode; onChange: (mode: DeliveryMode) => void }) {
  const modes = MODES.filter((option) => option.mode !== "zones" || SHOW_AREA_PRICING || mode === "zones");
  return (
    <DeliveryCard step={1} title="How the charge is worked out">
      <div
        className={`grid gap-2 ${modes.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}
        role="radiogroup"
        aria-label="How the charge is worked out"
      >
        {modes.map((option) => (
          <ChoiceCard
            key={option.mode}
            name="delivery-mode"
            checked={mode === option.mode}
            icon={option.icon}
            title={option.title}
            text={option.text}
            onSelect={() => onChange(option.mode)}
          />
        ))}
      </div>
    </DeliveryCard>
  );
}

export function FreeDeliveryCard({
  step,
  freeAbove,
  freeAfterCoupon,
  zoned,
  onChange,
}: {
  step: number;
  freeAbove: string;
  freeAfterCoupon: boolean;
  zoned: boolean;
  onChange: (patch: { freeAbove?: string; freeAfterCoupon?: boolean }) => void;
}) {
  const hasFree = freeAbove.trim() !== "";
  return (
    <DeliveryCard step={step} title="Free delivery" hint="Optional. Big orders can skip the delivery charge.">
      <div className="grid gap-4 sm:grid-cols-2">
        <MoneyInput
          label="Free delivery from"
          value={freeAbove}
          placeholder="Empty = always charge"
          hint={`Orders of this amount or more get free delivery.${zoned ? " A zone with its own free amount uses that instead." : ""}`}
          onChange={(value) => onChange({ freeAbove: value })}
        />
        <div className="grid content-start gap-1 sm:pt-7">
          <Switch isSelected={freeAfterCoupon} isDisabled={!hasFree} onChange={(on) => onChange({ freeAfterCoupon: on })}>
            <Switch.Content>
              <Switch.Control>
                <Switch.Thumb />
              </Switch.Control>
              <Label className="text-sm font-medium text-ink">Count coupon discounts</Label>
            </Switch.Content>
          </Switch>
          <span className="text-xs text-ink-muted">
            {!hasFree
              ? "Set a free delivery amount first."
              : freeAfterCoupon
                ? "On: checked after the coupon. ₹1,200 with a ₹300 coupon is ₹900, so it pays delivery if free starts at ₹999."
                : "Off: checked before the coupon. ₹1,200 with a ₹300 coupon still gets free delivery if free starts at ₹999."}
          </span>
        </div>
      </div>
    </DeliveryCard>
  );
}

export function InvoiceLineCard({
  step,
  label,
  gstPercent,
  shopGstPercent,
  onChange,
}: {
  step: number;
  label: string;
  gstPercent: string;
  shopGstPercent: number;
  onChange: (patch: { label?: string; gstPercent?: string }) => void;
}) {
  return (
    <DeliveryCard step={step} title="Cart and invoice" hint="How the delivery line is named and taxed.">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid content-start gap-1 text-sm font-medium text-ink">
          Name shown to shoppers
          <input
            type="text"
            maxLength={40}
            placeholder="Delivery"
            value={label}
            onChange={(event) => onChange({ label: event.target.value })}
            className={deliveryField}
          />
          <span className="text-xs font-normal text-ink-muted">For example "Home delivery". Empty means "Delivery".</span>
        </label>
        <label className="grid content-start gap-1 text-sm font-medium text-ink">
          GST inside the charge (%)
          <input
            type="number"
            min={0}
            max={100}
            step={1}
            placeholder={`Shop default (${shopGstPercent}%)`}
            value={gstPercent}
            onChange={(event) => onChange({ gstPercent: event.target.value })}
            className={deliveryField}
          />
          <span className="text-xs font-normal text-ink-muted">
            Charges include GST; this splits it out on the invoice. Empty uses the shop's rate.
          </span>
        </label>
      </div>
    </DeliveryCard>
  );
}
