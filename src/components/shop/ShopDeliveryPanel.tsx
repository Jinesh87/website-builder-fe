import { useEffect, useState } from "react";
import { Button, Label, Spinner, Switch } from "@heroui/react";
import { errorMessage } from "../../api/http.ts";
import { shopDeliveryApi, type ShopDeliveryInput, type ShopDeliverySettings } from "../../api/shop-delivery.ts";
import { formatPaise } from "../../api/wallet.ts";
import FormAlert from "../ui/FormAlert.tsx";

type Draft = {
  enabled: boolean;
  label: string;
  fee: string;
  freeAbove: string;
  freeAfterCoupon: boolean;
  gstPercent: string;
};

function rupees(paise: number | null): string {
  if (paise == null) return "";
  return String(paise / 100);
}

function draftOf(settings: ShopDeliverySettings): Draft {
  return {
    enabled: settings.enabled,
    label: settings.label,
    fee: rupees(settings.flatFeePaise),
    freeAbove: rupees(settings.freeAbovePaise),
    freeAfterCoupon: settings.freeAfterCoupon,
    gstPercent: settings.gstPercent == null ? "" : String(settings.gstPercent),
  };
}

/** Rupees typed in a box → paise. Empty = null; anything else that isn't a positive amount = NaN. */
function paiseOf(text: string): number | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  const value = Number(trimmed);
  return Number.isFinite(value) && value >= 0 ? Math.round(value * 100) : Number.NaN;
}

function toInput(draft: Draft): ShopDeliveryInput | string {
  const fee = paiseOf(draft.fee) ?? 0;
  const freeAbove = paiseOf(draft.freeAbove);
  const gst = draft.gstPercent.trim() ? Number(draft.gstPercent) : null;
  if (Number.isNaN(fee)) return "Enter the delivery charge in rupees.";
  if (draft.enabled && fee <= 0) return "Enter a delivery charge above ₹0, or turn delivery charges off.";
  if (freeAbove !== null && (Number.isNaN(freeAbove) || freeAbove <= 0)) return "Free delivery amount must be more than ₹0, or left empty.";
  if (gst !== null && (!Number.isInteger(gst) || gst < 0 || gst > 100)) return "GST percent must be a whole number from 0 to 100.";
  return {
    enabled: draft.enabled,
    label: draft.label.trim(),
    flatFeePaise: fee,
    freeAbovePaise: freeAbove,
    freeAfterCoupon: draft.freeAfterCoupon,
    gstPercent: gst,
  };
}

function summary(input: ShopDeliveryInput): string {
  const parts: string[] = [];
  if (input.enabled && input.flatFeePaise > 0) {
    parts.push(`Shoppers pay ${formatPaise(input.flatFeePaise)} for delivery on every online order`);
    if (input.freeAbovePaise) {
      parts.push(
        `free from ${formatPaise(input.freeAbovePaise)} ${input.freeAfterCoupon ? "after" : "before"} any coupon discount`,
      );
    }
  } else {
    parts.push("Delivery is free on every online order");
  }
  return parts.join(", ") + ".";
}

/** Shop → Delivery: the delivery charge and free-delivery amount for online orders. */
export default function ShopDeliveryPanel({ websiteId }: { websiteId: string }) {
  const [settings, setSettings] = useState<ShopDeliverySettings | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    shopDeliveryApi
      .get(websiteId)
      .then((loaded) => {
        setSettings(loaded);
        setDraft(draftOf(loaded));
      })
      .catch((err: unknown) => setLoadError(errorMessage(err)));
  }, [websiteId]);

  if (loadError) return <FormAlert status="danger">{loadError}</FormAlert>;
  if (!settings || !draft) {
    return (
      <div className="flex justify-center py-10">
        <Spinner aria-label="Loading delivery settings" />
      </div>
    );
  }

  const parsed = toInput(draft);
  const dirty = JSON.stringify(draft) !== JSON.stringify(draftOf(settings));

  function change(patch: Partial<Draft>) {
    setDraft((current) => (current ? { ...current, ...patch } : current));
    setMessage(null);
    setError(null);
  }

  async function save() {
    if (typeof parsed === "string") {
      setError(parsed);
      return;
    }
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const saved = await shopDeliveryApi.update(websiteId, parsed);
      setSettings(saved);
      setDraft(draftOf(saved));
      setMessage("Delivery settings saved. Checkout uses them from the next order.");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const field = "h-10 rounded-lg border border-ed-border bg-surface px-3 text-sm font-normal text-ink disabled:opacity-50";

  return (
    <section className="rounded-xl border border-line bg-surface p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="text-base font-semibold text-ink">Delivery charges</h2>
          <p className="mt-1 text-sm text-ink-body">
            Set how much shoppers pay to get their online order delivered. The same charge applies to every online
            order, whatever the address.
          </p>
          <ul className="mt-3 grid list-disc gap-1 pl-5 text-sm text-ink-body">
            <li>Shoppers see the delivery charge in their cart before they pay, and it's added to the total.</li>
            <li>You can make delivery free once the order reaches an amount you choose.</li>
            <li>The charge also appears on the invoice, order emails, the order page and sales reports.</li>
            <li>Coupons reduce the product price only, never the delivery charge.</li>
            <li>In-store POS sales never have a delivery charge.</li>
          </ul>
          <p className="mt-3 rounded-lg bg-canvas px-3 py-2 text-xs text-ink-muted">
            Example: charge ₹49, free from ₹999. A ₹600 order pays ₹649, and a ₹1,200 order pays ₹1,200 with free
            delivery.
          </p>
        </div>
        <Switch isSelected={draft.enabled} onChange={(enabled) => change({ enabled })}>
          <Switch.Content>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            <Label className="text-sm text-ink">{draft.enabled ? "Charge for delivery" : "Free delivery"}</Label>
          </Switch.Content>
        </Switch>
      </div>

      <div className="mt-5 grid max-w-xl gap-4">
        <label className="grid gap-1 text-sm font-medium text-ink">
          Delivery charge (₹, GST included)
          <input
            type="number"
            min={0}
            step="0.01"
            inputMode="decimal"
            value={draft.fee}
            disabled={!draft.enabled}
            onChange={(event) => change({ fee: event.target.value })}
            className={field}
          />
          <span className="text-xs font-normal text-ink-muted">
            The amount added to each online order. Turn the switch on to charge it.
          </span>
        </label>
        <label className="grid gap-1 text-sm font-medium text-ink">
          Free delivery from (₹)
          <input
            type="number"
            min={0}
            step="0.01"
            inputMode="decimal"
            placeholder="Leave empty to always charge"
            value={draft.freeAbove}
            disabled={!draft.enabled}
            onChange={(event) => change({ freeAbove: event.target.value })}
            className={field}
          />
          <span className="text-xs font-normal text-ink-muted">
            Orders of this amount or more get free delivery. Leave empty if delivery is never free.
          </span>
        </label>
        <div className="grid gap-1">
          <Switch
            isSelected={draft.freeAfterCoupon}
            isDisabled={!draft.enabled || !draft.freeAbove.trim()}
            onChange={(freeAfterCoupon) => change({ freeAfterCoupon })}
          >
            <Switch.Content>
              <Switch.Control>
                <Switch.Thumb />
              </Switch.Control>
              <Label className="text-sm font-medium text-ink">Count coupon discounts for free delivery</Label>
            </Switch.Content>
          </Switch>
          <span className="text-xs text-ink-muted">
            {draft.freeAfterCoupon
              ? "On: free delivery is checked on the total after the coupon. A ₹1,200 order with a ₹300 coupon is ₹900, so it pays for delivery if free delivery starts at ₹999."
              : "Off: free delivery is checked on the total before the coupon. A ₹1,200 order with a ₹300 coupon still gets free delivery if it starts at ₹999."}
          </span>
        </div>
        <label className="grid gap-1 text-sm font-medium text-ink">
          Name shown to shoppers
          <input
            type="text"
            maxLength={40}
            placeholder="Delivery"
            value={draft.label}
            disabled={!draft.enabled}
            onChange={(event) => change({ label: event.target.value })}
            className={field}
          />
          <span className="text-xs font-normal text-ink-muted">
            What the line is called in the cart and on the invoice, for example "Home delivery". Empty means "Delivery".
          </span>
        </label>
        <label className="grid gap-1 text-sm font-medium text-ink">
          GST inside the delivery charge (%)
          <input
            type="number"
            min={0}
            max={100}
            step={1}
            placeholder={`Shop default (${settings.shopGstPercent}%)`}
            value={draft.gstPercent}
            disabled={!draft.enabled}
            onChange={(event) => change({ gstPercent: event.target.value })}
            className={field}
          />
          <span className="text-xs font-normal text-ink-muted">
            The delivery charge already includes GST. This rate splits out the GST part on the invoice. Leave empty to use
            your shop's GST rate.
          </span>
        </label>

        {typeof parsed !== "string" && <p className="rounded-lg bg-canvas px-3 py-2 text-sm text-ink-body">{summary(parsed)}</p>}
        {error && <FormAlert status="danger">{error}</FormAlert>}
        {message && <FormAlert status="success">{message}</FormAlert>}
        <div>
          <Button size="sm" onPress={() => void save()} isDisabled={saving || !dirty}>
            {saving ? "Saving…" : "Save delivery settings"}
          </Button>
        </div>
      </div>
    </section>
  );
}
