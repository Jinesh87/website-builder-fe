import { useState, type ReactNode } from "react";
import { Label, Switch } from "@heroui/react";
import { errorMessage } from "../../api/http.ts";
import { offersApi, type Offer, type OfferDisplay, type OfferInput } from "../../api/offers.ts";
import CommonModal from "../ui/AppModal.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import TextAreaInput from "../ui/TextAreaInput.tsx";
import TextInput from "../ui/TextInput.tsx";
import { defaultWindow, istParts, istToIso } from "./offer-dates.ts";
import OfferDiscountFields, { type DiscountForm } from "./OfferDiscountFields.tsx";

const inputClass = "h-10 w-full rounded-lg border border-ed-border bg-surface px-3 text-sm font-normal text-ink";

const DISPLAYS: { value: OfferDisplay; label: string; hint: string }[] = [
  { value: "bar", label: "Banner", hint: "A strip at the bottom of every page. Visitors can close it." },
  { value: "popup", label: "Popup", hint: "Opens once for each visitor, a moment after the page loads." },
];

type Form = DiscountForm & {
  title: string;
  message: string;
  display: OfferDisplay;
  buttonLabel: string;
  buttonLink: string;
  imageUrl: string;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  paused: boolean;
};

function initialForm(offer: Offer | null): Form {
  if (!offer) {
    const { start, end } = defaultWindow();
    return { title: "", message: "", display: "bar", buttonLabel: "", buttonLink: "", discountPercent: "", appliesTo: "all", categoryIds: [], productIds: [], imageUrl: "", startDate: start.date, startTime: start.time, endDate: end.date, endTime: end.time, paused: false };
  }
  const start = istParts(offer.startsAt);
  const end = istParts(offer.endsAt);
  return {
    title: offer.title,
    message: offer.message ?? "",
    display: offer.display,
    buttonLabel: offer.buttonLabel ?? "",
    buttonLink: offer.buttonLink ?? "",
    discountPercent: offer.discountPercent ? String(offer.discountPercent) : "",
    appliesTo: offer.appliesTo,
    categoryIds: offer.categoryIds,
    productIds: offer.productIds,
    imageUrl: offer.imageUrl ?? "",
    startDate: start.date,
    startTime: start.time,
    endDate: end.date,
    endTime: end.time,
    paused: offer.paused,
  };
}

/** Problems the server would also reject, shown before saving. */
function check(form: Form): { input: OfferInput | null; problem: string | null } {
  const startsAt = istToIso(form.startDate, form.startTime);
  const endsAt = istToIso(form.endDate, form.endTime);
  if (form.title.trim().length < 2) return { input: null, problem: "Give the offer a title." };
  if (!startsAt || !endsAt) return { input: null, problem: "Pick the start and end date and time." };
  if (endsAt <= startsAt) return { input: null, problem: "The offer must end after it starts." };
  if (new Date(endsAt).getTime() <= Date.now()) return { input: null, problem: "The end time has already passed." };
  const link = form.buttonLink.trim();
  if (link && !/^(\/|https?:\/\/)/i.test(link)) return { input: null, problem: "Button links start with / (a page on your site) or https://" };
  if (link && !form.buttonLabel.trim()) return { input: null, problem: "Add the button text for the link." };
  const percent = form.discountPercent === "" ? null : Number(form.discountPercent);
  if (percent !== null && !(Number.isInteger(percent) && percent >= 1 && percent <= 90)) {
    return { input: null, problem: "The discount is 1% to 90%." };
  }
  if (percent && form.appliesTo === "categories" && form.categoryIds.length === 0) return { input: null, problem: "Pick at least one category for the discount." };
  if (percent && form.appliesTo === "products" && form.productIds.length === 0) return { input: null, problem: "Pick at least one product for the discount." };
  const { startDate: _sd, startTime: _st, endDate: _ed, endTime: _et, ...rest } = form;
  return { input: { ...rest, title: form.title.trim(), discountPercent: percent, startsAt, endsAt }, problem: null };
}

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
export default function OfferFormModal({ websiteId, shopOn, offer, onSaved, onClose }: Props) {
  const [form, setForm] = useState<Form>(() => initialForm(offer));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((current) => ({ ...current, [key]: value }));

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
                  onClick={() => set("display", option.value)}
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
