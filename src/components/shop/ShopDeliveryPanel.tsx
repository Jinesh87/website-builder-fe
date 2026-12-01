import { useEffect, useState } from "react";
import { Button, Label, Spinner, Switch } from "@heroui/react";
import { errorMessage } from "../../api/http.ts";
import { shopDeliveryApi, type ShopDeliveryInput, type ShopDeliverySettings } from "../../api/shop-delivery.ts";
import FormAlert from "../ui/FormAlert.tsx";
import { deliverySummary } from "./delivery-summary.ts";
import { DeliveryCard, MoneyInput } from "./delivery-ui.tsx";
import ShopDeliveryAbout from "./ShopDeliveryAbout.tsx";
import { DeliveryModeCard, FreeDeliveryCard, InvoiceLineCard } from "./ShopDeliveryCommonCards.tsx";
import { distanceDraftOf, distanceInputOf, type DistanceDraft } from "./delivery-distance.ts";
import { paiseOf, zoneDraftOf, zonesOf, type ZoneDraft } from "./delivery-zones.ts";
import ShopDeliveryDistanceEditor from "./ShopDeliveryDistanceEditor.tsx";
import ShopDeliveryZonesEditor from "./ShopDeliveryZonesEditor.tsx";

type Draft = {
  enabled: boolean;
  mode: "flat" | "zones" | "distance";
  distance: DistanceDraft;
  label: string;
  fee: string;
  freeAbove: string;
  freeAfterCoupon: boolean;
  gstPercent: string;
  deliverOutsideZones: boolean;
  zones: ZoneDraft[];
};

function rupees(paise: number | null): string {
  if (paise == null) return "";
  return String(paise / 100);
}

function draftOf(settings: ShopDeliverySettings): Draft {
  return {
    enabled: settings.enabled,
    mode: settings.mode,
    label: settings.label,
    fee: rupees(settings.flatFeePaise),
    freeAbove: rupees(settings.freeAbovePaise),
    freeAfterCoupon: settings.freeAfterCoupon,
    gstPercent: settings.gstPercent == null ? "" : String(settings.gstPercent),
    deliverOutsideZones: settings.deliverOutsideZones,
    zones: settings.zones.map(zoneDraftOf),
    distance: distanceDraftOf(settings),
  };
}

/** The saved distance settings, sent back unchanged while another mode is chosen. */
function savedDistance(settings: ShopDeliverySettings) {
  return {
    originLat: settings.originLat,
    originLng: settings.originLng,
    locationMethod: settings.locationMethod,
    roadFactor: settings.roadFactor,
    maxDistanceKm: settings.maxDistanceKm,
    distancePricing: settings.distancePricing,
  };
}

function toInput(draft: Draft, saved: ShopDeliverySettings): ShopDeliveryInput | string {
  const zoned = draft.mode === "zones";
  const byDistance = draft.mode === "distance";
  const distance = distanceInputOf(draft.distance);
  if (byDistance && typeof distance === "string") return distance;
  const fee = paiseOf(draft.fee) ?? 0;
  const freeAbove = paiseOf(draft.freeAbove);
  const gst = draft.gstPercent.trim() ? Number(draft.gstPercent) : null;
  if (Number.isNaN(fee)) return zoned ? "Enter the charge outside the zones in rupees." : "Enter the delivery charge in rupees.";
  if (draft.enabled && draft.mode === "flat" && fee <= 0) return "Enter a delivery charge above ₹0, or turn delivery charges off.";
  if (freeAbove !== null && (Number.isNaN(freeAbove) || freeAbove <= 0)) return "Free delivery amount must be more than ₹0, or left empty.";
  if (gst !== null && (!Number.isInteger(gst) || gst < 0 || gst > 100)) return "GST percent must be a whole number from 0 to 100.";
  const zones = zonesOf(draft.zones);
  if (typeof zones === "string") return zones;
  if (draft.enabled && zoned && !zones.some((zone) => zone.active)) {
    return "Add at least one zone that's switched on, or choose the same charge everywhere.";
  }
  return {
    enabled: draft.enabled,
    mode: draft.mode,
    label: draft.label.trim(),
    flatFeePaise: fee,
    freeAbovePaise: freeAbove,
    freeAfterCoupon: draft.freeAfterCoupon,
    gstPercent: gst,
    deliverOutsideZones: draft.deliverOutsideZones,
    zones,
    ...(typeof distance === "string" ? savedDistance(saved) : distance),
  };
}

/** Shop → Delivery: the delivery charge and free-delivery amount for online orders. */
export default function ShopDeliveryPanel({ websiteId }: { websiteId: string }) {
  const [settings, setSettings] = useState<ShopDeliverySettings | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  /** The saved settings as a draft; zone keys match the draft's, so "changed?" compares like for like. */
  const [baseline, setBaseline] = useState<Draft | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    shopDeliveryApi
      .get(websiteId)
      .then((loaded) => {
        const loadedDraft = draftOf(loaded);
        setSettings(loaded);
        setDraft(loadedDraft);
        setBaseline(loadedDraft);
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

  const parsed = toInput(draft, settings);
  const dirty = JSON.stringify(draft) !== JSON.stringify(baseline);
  const zoned = draft.mode === "zones";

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
      const savedDraft = draftOf(saved);
      setSettings(saved);
      setDraft(savedDraft);
      setBaseline(savedDraft);
      setMessage("Delivery settings saved. Checkout uses them from the next order.");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  /** Distance adds three cards (location, shoppers, prices); the others add one. */
  const afterPrices = draft.mode === "distance" ? 5 : 3;

  return (
    <div className="grid gap-4" data-delivery-panel>
      <section className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-line bg-surface p-5">
        <div className="max-w-2xl">
          <h2 className="text-base font-semibold text-ink">Delivery charges</h2>
          <p className="mt-1 text-sm text-ink-body">
            What shoppers pay to get an online order delivered. They see it in the cart before paying.
          </p>
          <ShopDeliveryAbout />
        </div>
        <Switch isSelected={draft.enabled} onChange={(enabled) => change({ enabled })}>
          <Switch.Content>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            <Label className="text-sm font-medium text-ink">{draft.enabled ? "Charging for delivery" : "Delivery is free"}</Label>
          </Switch.Content>
        </Switch>
      </section>

      {!draft.enabled ? (
        <p className="rounded-xl border border-dashed border-line bg-surface px-5 py-6 text-center text-sm text-ink-muted">
          Every online order gets free delivery. Turn the switch on to set a charge. Your earlier settings are
          kept.
        </p>
      ) : (
        <>
          <DeliveryModeCard mode={draft.mode} onChange={(mode) => change({ mode })} />

          {draft.mode === "distance" ? (
            <ShopDeliveryDistanceEditor
              websiteId={websiteId}
              draft={draft.distance}
              disabled={false}
              onChange={(patch) => change({ distance: { ...draft.distance, ...patch } })}
            />
          ) : zoned ? (
            <DeliveryCard
              step={2}
              title="Delivery zones"
              hint="Group PIN codes or states and give each group its own charge."
            >
              <ShopDeliveryZonesEditor zones={draft.zones} disabled={false} onChange={(zones) => change({ zones })} />
              <div className="grid gap-3 rounded-lg bg-canvas p-4">
                <Switch isSelected={draft.deliverOutsideZones} onChange={(deliverOutsideZones) => change({ deliverOutsideZones })}>
                  <Switch.Content>
                    <Switch.Control>
                      <Switch.Thumb />
                    </Switch.Control>
                    <Label className="text-sm font-medium text-ink">Also deliver outside these zones</Label>
                  </Switch.Content>
                </Switch>
                {draft.deliverOutsideZones ? (
                  <MoneyInput
                    label="Charge everywhere else"
                    className="max-w-xs"
                    value={draft.fee}
                    placeholder="0 = free"
                    hint="For addresses whose PIN code and state aren't in any zone."
                    onChange={(fee) => change({ fee })}
                  />
                ) : (
                  <span className="text-xs text-ink-muted">
                    Addresses outside the zones see "We don't deliver to this PIN code yet" and can't pay.
                  </span>
                )}
              </div>
            </DeliveryCard>
          ) : (
            <DeliveryCard step={2} title="Delivery charge" hint="Added to every online order. GST included.">
              <MoneyInput label="Charge" className="max-w-xs" value={draft.fee} onChange={(fee) => change({ fee })} />
            </DeliveryCard>
          )}

          <div className="grid gap-4 xl:grid-cols-2">
            <FreeDeliveryCard
              step={afterPrices}
              freeAbove={draft.freeAbove}
              freeAfterCoupon={draft.freeAfterCoupon}
              zoned={zoned}
              onChange={change}
            />
            <InvoiceLineCard
              step={afterPrices + 1}
              label={draft.label}
              gstPercent={draft.gstPercent}
              shopGstPercent={settings.shopGstPercent}
              onChange={change}
            />
          </div>
        </>
      )}

      <div className="sticky bottom-0 z-10 grid gap-3 rounded-xl border border-line bg-surface/95 p-4 shadow-lg backdrop-blur">
        {error && <FormAlert status="danger">{error}</FormAlert>}
        {message && <FormAlert status="success">{message}</FormAlert>}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="min-w-0 flex-1 text-sm text-ink-body">
            {typeof parsed === "string" ? <span className="text-amber-700">{parsed}</span> : deliverySummary(parsed)}
          </p>
          <Button size="sm" onPress={() => void save()} isDisabled={saving || !dirty || typeof parsed === "string"}>
            {saving ? "Saving…" : dirty ? "Save changes" : "Saved"}
          </Button>
        </div>
      </div>
    </div>
  );
}
