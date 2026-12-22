import type { LanguageLabelStyle, LanguageSwitcherData, LanguageSwitcherVariant } from "../../../site-kit/index.ts";
import { CheckboxField, FormGroup, SelectField, TextField } from "./fields.tsx";

const VARIANTS: { value: LanguageSwitcherVariant; label: string }[] = [
  { value: "dropdown", label: "Dropdown: 🌐 English ▾" },
  { value: "inline", label: "Side by side: English | हिन्दी" },
];

export const LANGUAGE_LABEL_OPTIONS: { value: LanguageLabelStyle; label: string }[] = [
  { value: "name", label: "Language name (हिन्दी)" },
  { value: "code", label: "Short code (HI)" },
];

const ALIGNS: { value: NonNullable<LanguageSwitcherData["align"]>; label: string }[] = [
  { value: "left", label: "Left" },
  { value: "center", label: "Centre" },
  { value: "right", label: "Right" },
];

/** Settings of the "Language switcher" block. */
export function LanguageSwitcherForm({ data, onChange }: { data: LanguageSwitcherData; onChange: (data: LanguageSwitcherData) => void }) {
  const set = (patch: Partial<LanguageSwitcherData>) => onChange({ ...data, ...patch });
  return (
    <FormGroup
      title="Language switcher"
      description="Lets visitors change the website's language. It only shows when your website has extra languages (Website → Languages)."
    >
      <SelectField label="Look" value={data.variant ?? "dropdown"} options={VARIANTS} onChange={(variant) => set({ variant })} />
      <SelectField label="Show as" value={data.label ?? "name"} options={LANGUAGE_LABEL_OPTIONS} onChange={(label) => set({ label })} />
      <SelectField label="Position" value={data.align ?? "center"} options={ALIGNS} onChange={(align) => set({ align })} />
      <CheckboxField label="Globe icon" checked={data.icon !== false} onChange={(icon) => set({ icon })} />
      <TextField
        label="Text before the menu"
        value={data.heading ?? ""}
        onChange={(heading) => set({ heading: heading || undefined })}
        maxLength={60}
        placeholder="e.g. Language"
      />
    </FormGroup>
  );
}
