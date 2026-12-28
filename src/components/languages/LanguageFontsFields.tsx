import { Button } from "@heroui/react";
import { RotateCcw, Type } from "lucide-react";
import {
  DEFAULT_LOOKS,
  languageName,
  TEXT_KINDS,
  type LanguageFontCatalog,
  type LanguageFontChoice,
  type SiteLanguageSettings,
  type TextKind,
} from "../../api/site-languages.ts";
import SelectInput from "../ui/SelectInput.tsx";
import { nearestWeight, WEIGHT_NAMES } from "./fontWeights.ts";
import { useFontPreview } from "./useFontPreview.ts";

type Props = {
  draft: SiteLanguageSettings;
  catalog: LanguageFontCatalog;
  onChange: (draft: SiteLanguageSettings) => void;
};

const KIND_LABELS: Record<TextKind, { label: string; hint: string }> = {
  heading: { label: "Headings", hint: "Page and section titles" },
  text: { label: "Normal text", hint: "Paragraphs, descriptions, labels" },
  menu: { label: "Header menu", hint: "Make it smaller when long words don't fit on one line" },
  button: { label: "Buttons", hint: "Book, Add to cart and other buttons" },
};

/** Website → Languages: per added language, one font for all its pages, and a size and weight per kind of text. */
export default function LanguageFontsFields({ draft, catalog, onChange }: Props) {
  const codes = draft.languages.filter((code) => catalog[code]);
  if (!codes.length) return null;
  const set = (code: string, choice: LanguageFontChoice | null) => {
    const fonts = { ...draft.fonts };
    if (choice) fonts[code] = choice;
    else delete fonts[code];
    onChange({ ...draft, fonts });
  };
  return (
    <fieldset className="mt-5">
      <legend className="text-sm font-medium text-ink">Fonts for translated pages</legend>
      <p className="mt-1 text-xs text-ink-muted">
        Your design's fonts only have English letters. Pick how each language's letters look on every page. English
        words, numbers and prices keep your design's font. To change one text only, use the Aa button in the
        translations list.
      </p>
      <div className="mt-3 flex flex-col gap-4">
        {codes.map((code) => (
          <LanguageFonts key={code} code={code} entry={catalog[code]} choice={draft.fonts[code]} onChange={(choice) => set(code, choice)} />
        ))}
      </div>
    </fieldset>
  );
}

function LanguageFonts({
  code,
  entry,
  choice,
  onChange,
}: {
  code: string;
  entry: LanguageFontCatalog[string];
  choice: LanguageFontChoice | undefined;
  onChange: (choice: LanguageFontChoice | null) => void;
}) {
  const font = entry.fonts.find((option) => option.family === (choice?.family ?? entry.family)) ?? entry.fonts[0];
  const look = (kind: TextKind) => ({
    size: choice?.[kind]?.size ?? DEFAULT_LOOKS[kind].size,
    weight: nearestWeight(font.weights, choice?.[kind]?.weight ?? DEFAULT_LOOKS[kind].weight),
  });
  useFontPreview(
    TEXT_KINDS.map((kind) => ({ family: font.family, weight: look(kind).weight })),
    entry.sample,
  );
  const setKind = (kind: TextKind, next: { size?: number; weight?: number }) =>
    onChange({ ...choice, family: font.family, [kind]: { ...look(kind), ...next } });
  const style = (kind: TextKind, base: number) => ({
    fontFamily: `"${font.family}", sans-serif`,
    fontWeight: look(kind).weight,
    fontSize: `${(base * look(kind).size) / 100}px`,
  });

  return (
    <div className="rounded-lg border border-line p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm font-medium text-ink">
          <Type className="size-4 text-ink-muted" aria-hidden />
          {languageName(code)}
        </p>
        {choice && (
          <Button size="sm" variant="ghost" onPress={() => onChange(null)}>
            <RotateCcw className="size-3.5" aria-hidden />
            Reset to automatic
          </Button>
        )}
      </div>

      <div className="mt-3 max-w-sm">
        <SelectInput
          label="Font style (all pages)"
          value={font.family}
          onChange={(family) => onChange({ ...choice, family })}
          options={entry.fonts.map((option) => ({ value: option.family, label: `${option.family} · ${option.style}` }))}
        />
      </div>

      <div className="mt-4 divide-y divide-line rounded-lg border border-line">
        {TEXT_KINDS.map((kind) => (
          <div key={kind} className="grid items-center gap-3 p-3 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)_minmax(0,1fr)]">
            <div>
              <p className="text-sm font-medium text-ink">{KIND_LABELS[kind].label}</p>
              <p className="text-xs text-ink-muted">{KIND_LABELS[kind].hint}</p>
            </div>
            <label className="flex items-center gap-2">
              <span className="sr-only">{KIND_LABELS[kind].label} size</span>
              <input
                type="range"
                min={70}
                max={130}
                step={5}
                value={look(kind).size}
                onChange={(event) => setKind(kind, { size: Number(event.target.value) })}
                className="min-w-0 flex-1 cursor-pointer accent-brand"
              />
              <span className="w-10 text-right text-xs text-ink-muted">{look(kind).size}%</span>
            </label>
            <SelectInput
              ariaLabel={`${KIND_LABELS[kind].label} weight`}
              value={String(look(kind).weight)}
              onChange={(weight) => setKind(kind, { weight: Number(weight) })}
              options={font.weights.map((weight) => ({ value: String(weight), label: WEIGHT_NAMES[weight] ?? String(weight) }))}
              isDisabled={font.weights.length < 2}
            />
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-md bg-surface-muted p-4" lang={code}>
        <p className="text-xs text-ink-muted">Preview</p>
        <p className="mt-2 flex flex-wrap gap-4 text-ink-body" style={style("menu", 15)}>
          <span>{entry.sample.split(/[,،]/)[0]}</span>
          <span>{entry.sample.split(/[,،]\s*/)[1] ?? entry.sample}</span>
        </p>
        <p className="mt-2 leading-snug text-ink" style={style("heading", 30)}>
          {entry.sample}
        </p>
        <p className="mt-1 leading-relaxed text-ink-body" style={style("text", 16)}>
          {entry.sample} · {entry.sample} · {entry.sample}
        </p>
        <span className="mt-3 inline-block rounded-full bg-ink px-4 py-1.5 text-surface" style={style("button", 14)}>
          {entry.sample.split(/[,،]/)[0]}
        </span>
      </div>
    </div>
  );
}
