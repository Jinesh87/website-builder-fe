import { useState, type ReactNode } from "react";
import { Label, Switch } from "@heroui/react";
import { errorMessage } from "../../api/http.ts";
import { festivalsApi, type Festival, type FestivalInput } from "../../api/festivals.ts";
import CommonModal from "../ui/AppModal.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import SelectInput from "../ui/SelectInput.tsx";
import TextInput from "../ui/TextInput.tsx";
import { defaultWindow, istParts, istToIso } from "../offers/offer-dates.ts";
import { DECORATIONS, EFFECTS, RIBBONS, FESTIVAL_PRESETS, nextDates, presetFor, type FestivalPreset } from "./festival-presets.ts";
import FestivalPreview from "./FestivalPreview.tsx";

const inputClass = "h-10 w-full rounded-lg border border-ed-border bg-surface px-3 text-sm font-normal text-ink";

type Form = Omit<FestivalInput, "startsAt" | "endsAt"> & { startDate: string; startTime: string; endDate: string; endTime: string };

function fromPreset(preset: FestivalPreset, current?: Form): Form {
  const window = defaultWindow();
  const dates = nextDates(preset);
  return {
    occasion: preset.occasion,
    greeting: preset.greeting,
    message: preset.message,
    showGreeting: true,
    ribbon: current?.ribbon ?? "classic",
    effect: preset.effect,
    decoration: preset.decoration,
    color: preset.color,
    accent: preset.accent,
    startDate: dates?.startDate ?? current?.startDate ?? window.start.date,
    startTime: dates ? "00:00" : (current?.startTime ?? window.start.time),
    endDate: dates?.endDate ?? current?.endDate ?? window.end.date,
    endTime: dates ? "23:59" : (current?.endTime ?? window.end.time),
    paused: current?.paused ?? false,
  };
}

function fromFestival(festival: Festival): Form {
  const start = istParts(festival.startsAt);
  const end = istParts(festival.endsAt);
  const { id: _id, status: _status, updatedAt: _updated, startsAt: _s, endsAt: _e, ...rest } = festival;
  return { ...rest, message: festival.message ?? "", startDate: start.date, startTime: start.time, endDate: end.date, endTime: end.time };
}

/** Problems the server would also reject, shown before saving. */
function check(form: Form): { input: FestivalInput | null; problem: string | null } {
  const startsAt = istToIso(form.startDate, form.startTime);
  const endsAt = istToIso(form.endDate, form.endTime);
  if (form.greeting.trim().length < 2) return { input: null, problem: "Write the greeting." };
  if (!startsAt || !endsAt) return { input: null, problem: "Pick the start and end date and time." };
  if (endsAt <= startsAt) return { input: null, problem: "The festival must end after it starts." };
  if (new Date(endsAt).getTime() <= Date.now()) return { input: null, problem: "The end time has already passed." };
  if (!form.showGreeting && form.effect === "none" && form.decoration === "none") return { input: null, problem: "Turn on the greeting, a decoration or an effect." };
  const { startDate: _sd, startTime: _st, endDate: _ed, endTime: _et, ...rest } = form;
  return { input: { ...rest, greeting: form.greeting.trim(), message: form.message.trim(), startsAt, endsAt }, problem: null };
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

function OnOff({ on, onChange, children }: { on: boolean; onChange: (on: boolean) => void; children: ReactNode }) {
  return (
    <Switch isSelected={on} onChange={onChange}>
      <Switch.Content>
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
        <Label className="text-sm font-medium text-ink">{children}</Label>
      </Switch.Content>
    </Switch>
  );
}

type Props = { websiteId: string; festival: Festival | null; onSaved: (festival: Festival) => void; onClose: () => void };

/** Add or edit a festival look: the occasion, its greeting, decoration and effect, and the dates it shows. */
export default function FestivalFormModal({ websiteId, festival, onSaved, onClose }: Props) {
  const [form, setForm] = useState<Form>(() => (festival ? fromFestival(festival) : fromPreset(FESTIVAL_PRESETS[0])));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((current) => ({ ...current, [key]: value }));

  const save = async () => {
    const { input, problem } = check(form);
    if (!input) return setError(problem);
    setSaving(true);
    setError(null);
    try {
      const api = festivalsApi(websiteId);
      onSaved(festival ? await api.update(festival.id, input) : await api.create(input));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <CommonModal
      isOpen
      onClose={onClose}
      size="lg"
      title={festival ? "Edit festival" : "Add a festival"}
      subtitle="Shows on your website during its dates and comes down by itself (India time)."
      primaryAction={{ label: festival ? "Save changes" : "Add festival", onPress: save, isPending: saving }}
      secondaryAction={{ label: "Cancel", onPress: onClose }}
    >
      <div className="space-y-4">
        {error && <FormAlert status="danger">{error}</FormAlert>}
        <div>
          <span className="mb-1 block text-sm font-medium text-ink">Occasion</span>
          <div className="flex flex-wrap gap-2">
            {FESTIVAL_PRESETS.map((preset) => (
              <button
                key={preset.occasion}
                type="button"
                aria-pressed={form.occasion === preset.occasion}
                onClick={() => setForm((current) => fromPreset(preset, current))}
                className={`rounded-full border px-3 py-1.5 text-sm transition ${form.occasion === preset.occasion ? "border-brand bg-brand-soft font-semibold text-ink ring-1 ring-brand" : "border-ed-border text-ink hover:border-ink-muted"}`}
              >
                <span aria-hidden>{preset.emoji}</span> {preset.label}
              </button>
            ))}
          </div>
          <span className="mt-1 block text-xs text-ink-muted">Picking an occasion fills in a greeting, colours and effects. Change anything you like.</span>
        </div>

        <TextInput label="Greeting" name="festival-greeting" value={form.greeting} onChange={(value) => set("greeting", value)} placeholder={`${presetFor(form.occasion).greeting || "Happy holidays!"}`} isRequired />
        <TextInput label="Message" name="festival-message" value={form.message} onChange={(value) => set("message", value)} placeholder="Our store is open all festival days." description="Optional, shown next to the greeting." />
        <OnOff on={form.showGreeting} onChange={(on) => set("showGreeting", on)}>
          {form.showGreeting ? "Greeting banner at the top of the page" : "No greeting banner (decorations and effect only)"}
        </OnOff>

        <section className="space-y-4 rounded-xl border border-line p-4">
          <h3 className="text-sm font-semibold text-ink">Design</h3>
          <FestivalPreview websiteId={websiteId} form={form} />
          <div className="grid gap-4 sm:grid-cols-2">
            {form.showGreeting && <SelectInput label="Banner style" value={form.ribbon} onChange={(value) => set("ribbon", value)} options={RIBBONS} />}
            <SelectInput label="Decoration along the top" value={form.decoration} onChange={(value) => set("decoration", value)} options={DECORATIONS} />
            <SelectInput label="Effect" value={form.effect} onChange={(value) => set("effect", value)} options={EFFECTS} />
            <Field label="Main colour" hint="Banner background.">
              <input type="color" className="h-10 w-full cursor-pointer rounded-lg border border-ed-border bg-surface p-1" value={form.color} onChange={(e) => set("color", e.target.value)} />
            </Field>
            <Field label="Second colour" hint="Banner edge and decorations.">
              <input type="color" className="h-10 w-full cursor-pointer rounded-lg border border-ed-border bg-surface p-1" value={form.accent} onChange={(e) => set("accent", e.target.value)} />
            </Field>
          </div>
        </section>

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
          <Field label="End time" hint="Everything comes down at this time.">
            <input type="time" className={inputClass} value={form.endTime} onChange={(e) => set("endTime", e.target.value)} />
          </Field>
        </div>

        <OnOff on={!form.paused} onChange={(on) => set("paused", !on)}>
          {form.paused ? "Paused: won't show even during its dates" : "On: shows during its dates"}
        </OnOff>
      </div>
    </CommonModal>
  );
}
