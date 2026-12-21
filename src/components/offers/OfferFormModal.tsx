import { useState, type ReactNode } from "react";
import { Label, Switch } from "@heroui/react";
import { errorMessage } from "../../api/http.ts";
import { offersApi, type Offer, type OfferDisplay } from "../../api/offers.ts";
import CommonModal from "../ui/AppModal.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import TextAreaInput from "../ui/TextAreaInput.tsx";
import TextInput from "../ui/TextInput.tsx";
import { check, initialForm, type OfferForm } from "./offer-form.ts";
import OfferDesignFields from "./OfferDesignFields.tsx";
import OfferDiscountFields from "./OfferDiscountFields.tsx";
import OfferPreview from "./OfferPreview.tsx";

const inputClass = "h-10 w-full rounded-lg border border-ed-border bg-surface px-3 text-sm font-normal text-ink";

const DISPLAYS: { value: OfferDisplay; label: string; hint: string }[] = [
  { value: "bar", label: "Banner", hint: "A strip on every page. Visitors can close it." },
  { value: "popup", label: "Popup", hint: "Opens once for each visitor, a moment after the page loads." },
];

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-ink">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-muted">{hint}</span>}
    </label>
  );
}

type Props = {
  websiteId: string;
  clientId: string;
  /** The website's shop is on: the offer can discount its products. */
  shopOn: boolean;
  /** Null to add a new offer. */
  offer: Offer | null;
  onSaved: (offer: Offer) => void;
  onClose: () => void;
};

/** Add or edit an offer: what it says, how it shows and when it runs. */
export default function OfferFormModal({ websiteId, clientId, shopOn, offer, onSaved, onClose }: Props) {
  const [form, setForm] = useState<OfferForm>(() => initialForm(offer));
  const [siteColor, setSiteColor] = useState("#0f7b6c");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof OfferForm>(key: K, value: OfferForm[K]) => setForm((current) => ({ ...current, [key]: value }));

  // A popup starts white and a banner solid, until the owner picks another style.
  const setDisplay = (display: OfferDisplay) =>
    setForm((current) => {
      const usual = (kind: OfferDisplay) => (kind === "popup" ? "light" : "solid");
      const look = current.design.look === usual(current.display) ? usual(display) : current.design.look;
      return { ...current, display, design: { ...current.design, look } };
    });

  const save = async () => {
    const { input, problem } = check(form);
    if (!input) return setError(problem);
    setSaving(true);
    setError(null);
    try {
      const api = offersApi(websiteId);
      onSaved(offer ? await api.update(offer.id, input) : await api.create(input));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <CommonModal
        isOpen
        onClose={onClose}
        // A stray click outside (e.g. the second of a double click on a photo) must not lose what was typed.
        enableBackdropClose={false}
        size="lg"
        title={offer ? "Edit offer" : "Add an offer"}
        subtitle="Goes live at the start time and comes down by itself at the end (India time)."
        primaryAction={{ label: offer ? "Save changes" : "Add offer", onPress: save, isPending: saving }}
        secondaryAction={{ label: "Cancel", onPress: onClose }}
      >
        <div className="space-y-4">
          {error && <FormAlert status="danger">{error}</FormAlert>}
          <TextInput label="Title" name="offer-title" value={form.title} onChange={(value) => set("title", value)} placeholder="Onam sale: 20% off" isRequired autoFocus />
          <TextAreaInput label="Message" name="offer-message" value={form.message} onChange={(value) => set("message", value)} placeholder="On all sarees until Sunday." rows={2} />

          <div>
            <span className="mb-1 block text-sm font-medium text-ink">Show it as</span>
            <div className="grid gap-2 sm:grid-cols-2">
              {DISPLAYS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={form.display === option.value}
                  onClick={() => setDisplay(option.value)}
                  className={`rounded-lg border p-3 text-left transition ${form.display === option.value ? "border-brand bg-brand-soft ring-1 ring-brand" : "border-ed-border hover:border-ink-muted"}`}
                >
                  <span className="block text-sm font-semibold text-ink">{option.label}</span>
                  <span className="mt-0.5 block text-xs text-ink-muted">{option.hint}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Starts on">
              <input type="date" className={inputClass} value={form.startDate} onChange={(e) => set("startDate", e.target.value)} />
            </Field>
            <Field label="Start time">
              <input type="time" className={inputClass} value={form.startTime} onChange={(e) => set("startTime", e.target.value)} />
            </Field>
            <Field label="Ends on">
              <input type="date" className={inputClass} value={form.endDate} min={form.startDate} onChange={(e) => set("endDate", e.target.value)} />
            </Field>
            <Field label="End time" hint="The offer disappears at this time.">
              <input type="time" className={inputClass} value={form.endTime} onChange={(e) => set("endTime", e.target.value)} />
            </Field>
          </div>

          <section className="space-y-4 rounded-xl border border-line p-4">
            <h3 className="text-sm font-semibold text-ink">Design</h3>
            <OfferPreview
              websiteId={websiteId}
              onSiteColor={setSiteColor}
              input={{ title: form.title, message: form.message, display: form.display, buttonLabel: form.buttonLabel, discountPercent: Number(form.discountPercent) || null, imageUrl: form.imageUrl, design: form.design }}
            />
            <OfferDesignFields
              websiteId={websiteId}
              clientId={clientId}
              display={form.display}
              design={form.design}
              imageUrl={form.imageUrl}
              siteColor={siteColor}
              onDesign={(patch) => setForm((current) => ({ ...current, design: { ...current.design, ...patch } }))}
              onImage={(url) => set("imageUrl", url)}
            />
          </section>

          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput label="Button text" name="offer-button" value={form.buttonLabel} onChange={(value) => set("buttonLabel", value)} placeholder="Shop now" />
            <TextInput label="Button link" name="offer-link" value={form.buttonLink} onChange={(value) => set("buttonLink", value)} placeholder="/shop" description="A page on your site (/shop) or https://…" />
          </div>
          {shopOn && (
            <OfferDiscountFields
              websiteId={websiteId}
              value={{ discountPercent: form.discountPercent, appliesTo: form.appliesTo, categoryIds: form.categoryIds, productIds: form.productIds }}
              onChange={(next) => setForm((current) => ({ ...current, ...next }))}
            />
          )}

          <Switch isSelected={!form.paused} onChange={(on: boolean) => set("paused", !on)}>
            <Switch.Content>
              <Switch.Control>
                <Switch.Thumb />
              </Switch.Control>
              <Label className="text-sm font-medium text-ink">{form.paused ? "Paused: won't show even during its dates" : "On: shows during its dates"}</Label>
            </Switch.Content>
          </Switch>
        </div>
      </CommonModal>
    </>
  );
}
