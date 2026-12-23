import { languageName, type SiteLanguageSettings } from "../../api/site-languages.ts";
import SelectInput from "../ui/SelectInput.tsx";

type Props = {
  draft: SiteLanguageSettings;
  onChange: (draft: SiteLanguageSettings) => void;
};

/** The language visitors see first, at the plain address; every other language gets its own prefix. */
export default function DefaultLanguageField({ draft, onChange }: Props) {
  const choices = [draft.mainLanguage, ...draft.languages];
  const value = choices.includes(draft.defaultLanguage) ? draft.defaultLanguage : draft.mainLanguage;
  const other = value === draft.mainLanguage ? draft.languages[0] : draft.mainLanguage;
  return (
    <div className="mt-5 max-w-md">
      <div className="max-w-xs">
        <SelectInput
          label="Visitors see this language first"
          value={value}
          onChange={(defaultLanguage) => onChange({ ...draft, defaultLanguage })}
          options={choices.map((code) => ({
            value: code,
            label: code === draft.mainLanguage ? `${languageName(code)} (written in)` : languageName(code),
          }))}
        />
      </div>
      <p className="mt-1.5 text-xs text-ink-muted">
        {languageName(value)} opens at your normal address, like <span className="font-mono">/about</span>.
        {other && (
          <>
            {" "}
            {languageName(other)} is at <span className="font-mono">/{other}/about</span>.
          </>
        )}
      </p>
    </div>
  );
}
