import { useEffect, useState } from "react";
import { Button, Label, Switch } from "@heroui/react";
import { errorMessage } from "../../../api/http.ts";
import { formatPoints, type LoyaltySettings, type ShopLoyaltyApi } from "../../../api/shop-loyalty.ts";
import FormAlert from "../../ui/FormAlert.tsx";
import SelectInput from "../../ui/SelectInput.tsx";
import { formatInr } from "../shop-format.ts";

const FIELD_CLASS =
  "h-9 w-full rounded-lg border border-ed-border bg-surface px-3 text-sm text-ink shadow-ed-xs transition-all duration-150 hover:border-ed-border-strong focus:border-ed-accent focus:outline-none focus:ring-2 focus:ring-ed-accent/15";

const EXPIRY_OPTIONS = [
  { value: "3", label: "3 months" },
  { value: "6", label: "6 months" },
  { value: "12", label: "12 months" },
  { value: "24", label: "2 years" },
  { value: "never", label: "Never" },
];

/** The form keeps what was typed; numbers are checked when saving. */
type Draft = { earn: string; value: string; min: string; max: string; expiry: string };

function toDraft(settings: LoyaltySettings): Draft {
  return {
    earn: String(settings.earnPointsPer100),
    value: String(settings.pointValuePaise / 100),
    min: String(settings.minRedeemPoints),
    max: String(settings.maxRedeemPercent),
    expiry: settings.expiryMonths ? String(settings.expiryMonths) : "never",
  };
}

/** The typed rules, or a sentence saying what to fix. */
function readDraft(draft: Draft): { rules: Omit<LoyaltySettings, "enabled"> } | { error: string } {
  const whole = (text: string) => (/^\d+$/.test(text.trim()) ? Number(text.trim()) : NaN);
  const earn = whole(draft.earn);
  const valuePaise = Math.round(Number(draft.value.trim()) * 100);
  const min = whole(draft.min);
  const max = whole(draft.max);
  if (!(earn >= 1 && earn <= 1000)) return { error: "Points per ₹100 must be a whole number from 1 to 1,000." };
  if (!draft.value.trim() || !(valuePaise >= 1 && valuePaise <= 10_000)) return { error: "A point must be worth between ₹0.01 and ₹100." };
  if (!(min >= 0)) return { error: "The minimum to use must be a whole number of points." };
  if (!(max >= 1 && max <= 100)) return { error: "Points can pay for 1% to 100% of an order." };
  return {
    rules: {
      earnPointsPer100: earn,
      pointValuePaise: valuePaise,
      minRedeemPoints: min,
      maxRedeemPercent: max,
      expiryMonths: draft.expiry === "never" ? null : Number(draft.expiry),
    },
  };
}

/** "A ₹1,000 order earns 50 points, worth ₹50 off a later order." */
function example(rules: Omit<LoyaltySettings, "enabled">): string {
  const points = Math.floor((100_000 * rules.earnPointsPer100) / 10_000);
  return `A ₹1,000 order earns ${formatPoints(points)} points, worth ${formatInr(points * rules.pointValuePaise)} off a later order.`;
}

function NumberField({ id, label, hint, value, onChange, prefix, suffix }: {
  id: string;
  label: string;
  hint: string;
  value: string;
  onChange: (value: string) => void;
  prefix?: string;
  suffix?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-ink">{label}</label>
      <div className="flex items-center gap-2">
        {prefix && <span className="text-sm text-ink-muted">{prefix}</span>}
        <input id={id} inputMode="decimal" value={value} onChange={(event) => onChange(event.target.value)} className={FIELD_CLASS} />
        {suffix && <span className="shrink-0 text-sm text-ink-muted">{suffix}</span>}
      </div>
      <p className="mt-1 text-xs text-ink-muted">{hint}</p>
    </div>
  );
}

/** Shop → Loyalty points: the on/off switch and the rules. */
export default function LoyaltySettingsCard({
  api,
  settings,
  onSaved,
}: {
  api: ShopLoyaltyApi;
  settings: LoyaltySettings;
  onSaved: (settings: LoyaltySettings) => void;
}) {
  const [draft, setDraft] = useState<Draft>(() => toDraft(settings));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => setDraft(toDraft(settings)), [settings]);

  const read = readDraft(draft);
  const changed = JSON.stringify(draft) !== JSON.stringify(toDraft(settings));
  const set = (patch: Partial<Draft>) => {
    setSaved(false);
    setDraft((current) => ({ ...current, ...patch }));
  };

  async function save(patch: Partial<LoyaltySettings>) {
    setSaving(true);
    setError(null);
    try {
      onSaved(await api.saveSettings(patch));
      setSaved(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-xl border border-line bg-surface p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="text-base font-semibold text-ink">Points rules</h2>
          <p className="mt-1 text-sm text-ink-body">
            Signed-in customers earn points when an order is delivered and use them for money off at checkout. Points
            used on a cancelled or returned order are given back, and points earned on a returned order are taken back.
          </p>
        </div>
        <Switch isSelected={settings.enabled} onChange={(next) => void save({ enabled: next })} isDisabled={saving}>
          <Switch.Content>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            <Label className="text-sm text-ink">{settings.enabled ? "Points on" : "Points off"}</Label>
          </Switch.Content>
        </Switch>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <NumberField id="loyalty-earn" label="Points earned" hint="For every ₹100 spent on products, after any coupon. Delivery earns nothing." value={draft.earn} onChange={(earn) => set({ earn })} suffix="per ₹100" />
        <NumberField id="loyalty-value" label="One point is worth" hint="Taken off at checkout." value={draft.value} onChange={(value) => set({ value })} prefix="₹" />
        <NumberField id="loyalty-min" label="Points needed to start using them" hint="Customers with fewer can't use points yet." value={draft.min} onChange={(min) => set({ min })} suffix="points" />
        <NumberField id="loyalty-max" label="Points can pay up to" hint="Of the products in an order." value={draft.max} onChange={(max) => set({ max })} suffix="%" />
        <div>
          <SelectInput label="Points expire after" value={draft.expiry} onChange={(expiry) => set({ expiry })} options={EXPIRY_OPTIONS} />
          <p className="mt-1 text-xs text-ink-muted">Counted from the day they were earned.</p>
        </div>
      </div>

      <p className="mt-4 rounded-lg bg-canvas px-3 py-2 text-sm text-ink-body">
        {"error" in read ? read.error : example(read.rules)}
      </p>

      {error && (
        <div className="mt-4">
          <FormAlert status="danger">{error}</FormAlert>
        </div>
      )}
      <div className="mt-4 flex items-center gap-3">
        <Button
          size="sm"
          isDisabled={!changed || saving || "error" in read}
          isPending={saving}
          onPress={() => "rules" in read && void save(read.rules)}
        >
          Save rules
        </Button>
        {saved && !changed && <span className="text-sm text-emerald-700">Saved.</span>}
      </div>
    </section>
  );
}
