import { useSiteLanguagesPreview } from "../../../site-kit/language-preview.tsx";
import type { HeaderData, LanguageButtonPosition, LanguageButtonSettings } from "../../../site-kit/index.ts";
import { CheckboxField, FormGroup, SelectField } from "./fields.tsx";
import { LANGUAGE_LABEL_OPTIONS } from "./LanguageSwitcherForm.tsx";

const POSITIONS: { value: LanguageButtonPosition; label: string }[] = [
  { value: "auto", label: "Automatic (header on computers, floating on phones)" },
  { value: "header", label: "In the header (also inside the phone menu)" },
  { value: "floating-left", label: "Floating, bottom-left" },
  { value: "floating-right", label: "Floating, bottom-right" },
  { value: "footer", label: "In the footer" },
  { value: "manual", label: "Only where I add a Language switcher block" },
];

/** "Language button" group of the header form: where a multi-language site shows its language menu. */
export function HeaderLanguageFields({ header, onChange }: { header: HeaderData; onChange: (header: HeaderData) => void }) {
  const languages = useSiteLanguagesPreview();
  const settings = header.languageButton ?? {};
  // In the editor, only websites with extra languages get the group.
  if (languages && !languages.length) return null;
  const set = (patch: Partial<LanguageButtonSettings>) => onChange({ ...header, languageButton: { ...settings, ...patch } });
  return (
    <FormGroup
      title="Language button"
      description="For websites in more than one language (Website → Languages). Visitors use it to switch language."
    >
      <SelectField label="Where it shows" value={settings.position ?? "auto"} options={POSITIONS} onChange={(position) => set({ position })} />
      {settings.position !== "manual" && (
        <>
          <SelectField label="Show as" value={settings.label ?? "name"} options={LANGUAGE_LABEL_OPTIONS} onChange={(label) => set({ label })} />
          <CheckboxField label="Globe icon" checked={settings.icon !== false} onChange={(icon) => set({ icon })} />
        </>
      )}
    </FormGroup>
  );
}
