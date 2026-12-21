import { useEffect, useState } from "react";
import { Button, Label, Switch } from "@heroui/react";
import { errorMessage } from "../../api/http.ts";
import { websitesApi, type ShopDeliverySlotsSetup, type WebsiteDetail } from "../../api/websites.ts";
import FormAlert from "../ui/FormAlert.tsx";

const DEFAULT_SETUP: ShopDeliverySlotsSetup = { enabled: false, daysAhead: 2, cutoffMinutes: 120, slots: [] };
const MAX_SLOTS = 12;
const inputClass = "h-10 rounded-lg border border-ed-border bg-surface px-3 text-sm font-normal text-ink";

type SlotDraft = { time: string; label: string; enabled: boolean };

function toDrafts(setup: ShopDeliverySlotsSetup | null): SlotDraft[] {
  const slots = setup?.slots ?? [];
  return slots.map((slot) => ({ time: slot.time, label: slot.label ?? "", enabled: slot.enabled !== false }));
}

function SettingSwitch({
  on,
  onChange,
  disabled,
  onLabel,
  offLabel,
}: {
  on: boolean;
  onChange: (on: boolean) => void;
  disabled?: boolean;
  onLabel: string;
  offLabel: string;
}) {
  return (
    <Switch isSelected={on} onChange={onChange} isDisabled={disabled}>
      <Switch.Content>
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
        <Label className="text-sm text-ink">{on ? onLabel : offLabel}</Label>
      </Switch.Content>
    </Switch>
  );
}

/** Shop settings: Cash on Delivery and the delivery slots shoppers pick at checkout. */
export default function DeliverySettingsCard({
  website,
  onChange,
}: {
  website: WebsiteDetail;
  onChange: (website: WebsiteDetail) => void;
}) {
  const saved = website.shopDeliverySlots ?? DEFAULT_SETUP;
  const [slotsOn, setSlotsOn] = useState(saved.enabled);
  const [daysAhead, setDaysAhead] = useState(String(saved.daysAhead));
  const [cutoff, setCutoff] = useState(String(saved.cutoffMinutes));
  const [dailyStock, setDailyStock] = useState(saved.dailyStock === true);
  const [slots, setSlots] = useState<SlotDraft[]>(() => toDrafts(website.shopDeliverySlots));
  const [savingCod, setSavingCod] = useState(false);
  const [savingSlots, setSavingSlots] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const next = website.shopDeliverySlots ?? DEFAULT_SETUP;
    setSlotsOn(next.enabled);
    setDaysAhead(String(next.daysAhead));
    setCutoff(String(next.cutoffMinutes));
    setDailyStock(next.dailyStock === true);
    setSlots(toDrafts(website.shopDeliverySlots));
  }, [website.id, website.shopDeliverySlots]);

  const codInstalled = website.activeModules.includes("shop.cod");

  async function toggleCod(shopCodEnabled: boolean) {
    setSavingCod(true);
    setError(null);
    try {
      onChange(await websitesApi.update(website.id, { shopCodEnabled }));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSavingCod(false);
    }
  }

  async function saveSlots() {
    setError(null);
    setMessage(null);
    const filled = slots.filter((slot) => slot.time);
    if (slotsOn && filled.length === 0) {
      setError("Add at least one delivery time, or turn delivery slots off.");
      return;
    }
    const times = filled.map((slot) => slot.time);
    if (new Set(times).size !== times.length) {
      setError("Each delivery time can be added once.");
      return;
    }
    setSavingSlots(true);
    try {
      const updated = await websitesApi.update(website.id, {
        shopDeliverySlots: {
          enabled: slotsOn,
          daysAhead: Math.min(7, Math.max(1, Number(daysAhead) || 1)),
          cutoffMinutes: Math.min(1440, Math.max(0, Number(cutoff) || 0)),
          dailyStock,
          slots: filled.map((slot) => ({
            time: slot.time,
            ...(slot.label.trim() ? { label: slot.label.trim() } : {}),
            enabled: slot.enabled,
          })),
        },
      });
      onChange(updated);
      setMessage("Delivery slots saved.");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSavingSlots(false);
    }
  }

  const updateSlot = (index: number, patch: Partial<SlotDraft>) =>
    setSlots((current) => current.map((slot, i) => (i === index ? { ...slot, ...patch } : slot)));

  return (
    <section className="rounded-xl border border-line bg-surface p-6">
      {codInstalled && (
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="text-base font-semibold text-ink">Cash on Delivery</h2>
            <p className="mt-1 text-sm text-ink-body">
              Let shoppers place an order and pay the delivery person in cash. The order shows as “Cash on Delivery –
              unpaid” until you set it to Delivered.
            </p>
          </div>
          <SettingSwitch
            on={website.shopCodEnabled}
            onChange={(on) => void toggleCod(on)}
            disabled={savingCod}
            onLabel="Cash on Delivery on"
            offLabel="Cash on Delivery off"
          />
        </div>
      )}
      {!website.shopDeliveryPicker && error && (
        <div className="mt-4 max-w-xl">
          <FormAlert status="danger">{error}</FormAlert>
        </div>
      )}

      {website.shopDeliveryPicker && (
        <div className={codInstalled ? "mt-6 border-t border-line pt-6" : ""}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="text-base font-semibold text-ink">Delivery slots</h2>
              <p className="mt-1 text-sm text-ink-body">
                The times you deliver each day. Shoppers pick one at checkout, and a slot closes before it starts so you
                have time to pack. Your site’s “Next delivery” banner updates on its own.
              </p>
            </div>
            <SettingSwitch on={slotsOn} onChange={setSlotsOn} onLabel="Delivery slots on" offLabel="Delivery slots off" />
          </div>

          {slotsOn && (
            <div className="mt-5 max-w-xl space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1 text-sm font-medium text-ink">
                  Close a slot (minutes before it starts)
                  <input
                    type="number"
                    min={0}
                    max={1440}
                    value={cutoff}
                    onChange={(event) => setCutoff(event.target.value)}
                    className={inputClass}
                  />
                </label>
                <label className="grid gap-1 text-sm font-medium text-ink">
                  Days shoppers can book ahead
                  <input
                    type="number"
                    min={1}
                    max={7}
                    value={daysAhead}
                    onChange={(event) => setDaysAhead(event.target.value)}
                    className={inputClass}
                  />
                </label>
              </div>
              <div className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-line p-3">
                <div className="max-w-md">
                  <p className="text-sm font-medium text-ink">Daily stock per slot</p>
                  <p className="mt-0.5 text-xs text-ink-body">
                    Set how many of each product you make for each delivery time in Inventory → Daily slot stock. It
                    refills every day. When a slot sells out, the site shows the next time it’s available.
                  </p>
                </div>
                <SettingSwitch on={dailyStock} onChange={setDailyStock} onLabel="On" offLabel="Off" />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-ink">Delivery times</span>
                  <Button
                    size="sm"
                    variant="outline"
                    onPress={() => setSlots((current) => [...current, { time: "", label: "", enabled: true }])}
                    isDisabled={slots.length >= MAX_SLOTS}
                  >
                    Add time
                  </Button>
                </div>
                {slots.length === 0 && <p className="text-sm text-ink-body">No delivery times yet. Add one, e.g. 13:00.</p>}
                {slots.map((slot, index) => (
                  <div key={index} className="flex flex-wrap items-center gap-2">
                    <input
                      type="time"
                      aria-label="Delivery time"
                      value={slot.time}
                      onChange={(event) => updateSlot(index, { time: event.target.value })}
                      className={`${inputClass} w-32`}
                    />
                    <input
                      type="text"
                      aria-label="Name shown to shoppers (optional)"
                      placeholder="Name (optional), e.g. Lunch"
                      maxLength={40}
                      value={slot.label}
                      onChange={(event) => updateSlot(index, { label: event.target.value })}
                      className={`${inputClass} min-w-0 flex-1`}
                    />
                    <SettingSwitch
                      on={slot.enabled}
                      onChange={(enabled) => updateSlot(index, { enabled })}
                      onLabel="Open"
                      offLabel="Closed"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      onPress={() => setSlots((current) => current.filter((_, i) => i !== index))}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-4 max-w-xl space-y-3">
            {error && <FormAlert status="danger">{error}</FormAlert>}
            {message && <FormAlert status="success">{message}</FormAlert>}
            <Button size="sm" onPress={() => void saveSlots()} isDisabled={savingSlots}>
              {savingSlots ? "Saving…" : "Save delivery slots"}
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
