import { useEffect, useState } from "react";
import { Button, Label, Switch } from "@heroui/react";
import { ImagePlus, X } from "lucide-react";
import { errorMessage } from "../../../api/http.ts";
import type { GiftCardSettings, ShopGiftCardsApi } from "../../../api/shop-gift-cards.ts";
import MediaPickerDialog from "../../media/MediaPickerDialog.tsx";
import FormAlert from "../../ui/FormAlert.tsx";
import SelectInput from "../../ui/SelectInput.tsx";
import { formatInr } from "../shop-format.ts";
import GiftCardPreview from "./GiftCardPreview.tsx";

const FIELD_CLASS =
  "h-9 w-full rounded-lg border border-ed-border bg-surface px-3 text-sm text-ink shadow-ed-xs transition-all duration-150 hover:border-ed-border-strong focus:border-ed-accent focus:outline-none focus:ring-2 focus:ring-ed-accent/15";

const VALIDITY_OPTIONS = [
  { value: "6", label: "6 months" },
  { value: "12", label: "1 year" },
  { value: "24", label: "2 years" },
  { value: "36", label: "3 years" },
  { value: "never", label: "Never expires" },
];

const COLORS = ["#1f2937", "#7c2d12", "#9f1239", "#1e3a8a", "#065f46", "#6b21a8", "#b45309", "#0f766e"];

type Draft = {
  amounts: string;
  customAmount: boolean;
  min: string;
  max: string;
  validity: string;
  color: string;
  imageMediaId: string | null;
  imageUrl: string | null;
  terms: string;
};

const rupees = (paise: number) => String(paise / 100);

function toDraft(settings: GiftCardSettings): Draft {
  return {
    amounts: settings.amountsPaise.map(rupees).join(", "),
    customAmount: settings.customAmount,
    min: rupees(settings.minCustomPaise),
    max: rupees(settings.maxCustomPaise),
    validity: settings.validityMonths ? String(settings.validityMonths) : "never",
    color: settings.cardColor,
    imageMediaId: settings.imageMediaId,
    imageUrl: settings.imageUrl,
    terms: settings.terms ?? "",
  };
}

type Saved = Omit<GiftCardSettings, "enabled" | "imageUrl">;

/** The typed settings, or a sentence saying what to fix. */
function readDraft(draft: Draft): { settings: Saved } | { error: string } {
  const toPaise = (text: string) => (/^\d+$/.test(text.trim()) ? Number(text.trim()) * 100 : NaN);
  const parts = draft.amounts.split(/[,\s]+/).filter(Boolean);
  const amounts = parts.map(toPaise);
  if (amounts.some((amount) => !(amount >= 100))) return { error: "Amounts must be whole rupees, e.g. 500, 1000, 2000." };
  if (amounts.length > 8) return { error: "Offer at most 8 amounts." };
  const min = toPaise(draft.min);
  const max = toPaise(draft.max);
  if (draft.customAmount && !(min >= 100 && max >= min)) return { error: "Set a smallest and largest amount, smallest first." };
  if (!draft.customAmount && amounts.length === 0) return { error: "Offer at least one amount, or let shoppers type their own." };
  return {
    settings: {
      amountsPaise: [...new Set(amounts)].sort((a, b) => a - b),
      customAmount: draft.customAmount,
      minCustomPaise: Number.isFinite(min) ? min : 50000,
      maxCustomPaise: Number.isFinite(max) ? max : 1000000,
      validityMonths: draft.validity === "never" ? null : Number(draft.validity),
      cardColor: draft.color,
      imageMediaId: draft.imageMediaId,
      terms: draft.terms.trim() || null,
    },
  };
}

/** Shop → Gift cards: the on/off switch, amounts, how long cards last and how they look. */
export default function GiftCardSettingsCard({
  api,
  clientId,
  websiteId,
  settings,
  shopName,
  onSaved,
}: {
  api: ShopGiftCardsApi;
  clientId: string;
  websiteId: string;
  settings: GiftCardSettings;
  shopName: string;
  onSaved: (settings: GiftCardSettings) => void;
}) {
  const [draft, setDraft] = useState<Draft>(() => toDraft(settings));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [picking, setPicking] = useState(false);

  useEffect(() => setDraft(toDraft(settings)), [settings]);

  const read = readDraft(draft);
  const changed = JSON.stringify(draft) !== JSON.stringify(toDraft(settings));
  const set = (patch: Partial<Draft>) => {
    setSaved(false);
    setDraft((current) => ({ ...current, ...patch }));
  };

  async function save(patch: Partial<Saved & { enabled: boolean }>) {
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

  const previewAmount = "settings" in read ? (read.settings.amountsPaise[1] ?? read.settings.amountsPaise[0] ?? read.settings.minCustomPaise) : 100000;

  return (
    <section className="rounded-xl border border-line bg-surface p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="text-base font-semibold text-ink">Gift card settings</h2>
          <p className="mt-1 text-sm text-ink-body">
            Signed-in customers buy cards from the Gift cards tab of their account, pay online, and send them to a friend
            now or on a date. The code works at checkout, over several orders, until its balance is used up.
          </p>
        </div>
        <Switch isSelected={settings.enabled} onChange={(next) => void save({ enabled: next })} isDisabled={saving}>
          <Switch.Content>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            <Label className="text-sm text-ink">{settings.enabled ? "Gift cards on" : "Gift cards off"}</Label>
          </Switch.Content>
        </Switch>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-4">
          <div>
            <label htmlFor="gift-amounts" className="mb-1 block text-sm font-medium text-ink">Amounts to offer (₹)</label>
            <input id="gift-amounts" value={draft.amounts} onChange={(event) => set({ amounts: event.target.value })} placeholder="500, 1000, 2000" className={FIELD_CLASS} />
            <p className="mt-1 text-xs text-ink-muted">Separate them with commas.</p>
          </div>
          <label className="flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" checked={draft.customAmount} onChange={(event) => set({ customAmount: event.target.checked })} className="size-4 accent-ink" />
            Let shoppers type any amount
          </label>
          {draft.customAmount && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="gift-min" className="mb-1 block text-sm font-medium text-ink">Smallest (₹)</label>
                <input id="gift-min" inputMode="numeric" value={draft.min} onChange={(event) => set({ min: event.target.value })} className={FIELD_CLASS} />
              </div>
              <div>
                <label htmlFor="gift-max" className="mb-1 block text-sm font-medium text-ink">Largest (₹)</label>
                <input id="gift-max" inputMode="numeric" value={draft.max} onChange={(event) => set({ max: event.target.value })} className={FIELD_CLASS} />
              </div>
            </div>
          )}
          <div className="max-w-xs">
            <SelectInput label="Cards can be used for" value={draft.validity} onChange={(validity) => set({ validity })} options={VALIDITY_OPTIONS} />
            <p className="mt-1 text-xs text-ink-muted">Counted from the day the card is sent.</p>
          </div>
          <div>
            <p className="mb-1 text-sm font-medium text-ink">Card colour</p>
            <div className="flex flex-wrap items-center gap-2">
              {COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  aria-label={`Colour ${color}`}
                  aria-pressed={draft.color === color}
                  onClick={() => set({ color })}
                  className={`size-8 rounded-full border-2 ${draft.color === color ? "border-ink ring-2 ring-ink/20" : "border-white shadow"}`}
                  style={{ background: color }}
                />
              ))}
              <input type="color" aria-label="Other colour" value={draft.color} onChange={(event) => set({ color: event.target.value })} className="size-8 cursor-pointer rounded-full border border-line bg-surface p-0.5" />
            </div>
          </div>
          <div>
            <p className="mb-1 text-sm font-medium text-ink">Card picture (optional)</p>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onPress={() => setPicking(true)}>
                <ImagePlus className="size-4" aria-hidden />
                {draft.imageMediaId ? "Change picture" : "Choose picture"}
              </Button>
              {draft.imageMediaId && (
                <Button size="sm" variant="ghost" onPress={() => set({ imageMediaId: null, imageUrl: null })}>
                  <X className="size-4" aria-hidden />
                  Remove
                </Button>
              )}
            </div>
            <p className="mt-1 text-xs text-ink-muted">Shown at the top of the card in emails and the account page.</p>
          </div>
          <div>
            <label htmlFor="gift-terms" className="mb-1 block text-sm font-medium text-ink">Terms (optional)</label>
            <textarea
              id="gift-terms"
              rows={2}
              maxLength={300}
              value={draft.terms}
              onChange={(event) => set({ terms: event.target.value })}
              placeholder="e.g. Can't be exchanged for cash."
              className="w-full rounded-lg border border-ed-border bg-surface px-3 py-2 text-sm text-ink focus:border-ed-accent focus:outline-none focus:ring-2 focus:ring-ed-accent/15"
            />
          </div>
        </div>
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-ink-muted">Preview</p>
          <GiftCardPreview
            shopName={shopName}
            amountPaise={previewAmount}
            color={draft.color}
            imageUrl={draft.imageUrl}
            recipientName="Anu"
            message="Happy birthday!"
          />
          {"settings" in read && read.settings.amountsPaise.length > 0 && (
            <p className="mt-2 text-xs text-ink-muted">Shoppers choose from {read.settings.amountsPaise.map(formatInr).join(", ")}.</p>
          )}
        </div>
      </div>

      {"error" in read && <p className="mt-4 rounded-lg bg-canvas px-3 py-2 text-sm text-ink-body">{read.error}</p>}
      {error && (
        <div className="mt-4">
          <FormAlert status="danger">{error}</FormAlert>
        </div>
      )}
      <div className="mt-4 flex items-center gap-3">
        <Button size="sm" isDisabled={!changed || saving || "error" in read} isPending={saving} onPress={() => "settings" in read && void save(read.settings)}>
          Save settings
        </Button>
        {saved && !changed && <span className="text-sm text-emerald-700">Saved.</span>}
      </div>

      {picking && (
        <MediaPickerDialog
          clientId={clientId}
          websiteId={websiteId}
          kind="IMAGE"
          onClose={() => setPicking(false)}
          onPick={(file) => {
            set({ imageMediaId: file.id, imageUrl: file.url });
            setPicking(false);
          }}
        />
      )}
    </section>
  );
}
