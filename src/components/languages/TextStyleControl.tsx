import { useState } from "react";
import { Button } from "@heroui/react";
import { errorMessage } from "../../api/http.ts";
import { siteLanguagesApi, type SiteTranslationRow, type TextStyle } from "../../api/site-languages.ts";
import SelectInput from "../ui/SelectInput.tsx";
import { WEIGHT_NAMES } from "./fontWeights.ts";

type Props = {
  row: SiteTranslationRow;
  websiteId: string;
  language: string;
  onSaved: (row: SiteTranslationRow) => void;
};

const SAME = "same";
const WEIGHTS = [300, 400, 500, 600, 700, 800];

/** Short words for a text's own style, e.g. "85% · Bold". */
function styleLabel(style: TextStyle): string {
  return [style.size !== undefined ? `${style.size}%` : "", style.weight !== undefined ? WEIGHT_NAMES[style.weight] : ""]
    .filter(Boolean)
    .join(" · ");
}

/** The "Aa" button of one translation line: this text's own size and weight on the language's pages. */
export default function TextStyleControl({ row, websiteId, language, onSaved }: Props) {
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState(row.style?.size ?? 100);
  const [weight, setWeight] = useState(row.style?.weight !== undefined ? String(row.style.weight) : SAME);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(style: TextStyle) {
    setSaving(true);
    setError(null);
    try {
      const saved = await siteLanguagesApi(websiteId).saveStyle(language, row.hash, style);
      onSaved(saved);
      setSize(saved.style?.size ?? 100);
      setWeight(saved.style?.weight !== undefined ? String(saved.style.weight) : SAME);
      setOpen(false);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (!open) {
    return (
      <Button
        size="sm"
        variant={row.style ? "outline" : "ghost"}
        onPress={() => setOpen(true)}
        isDisabled={!row.text}
        aria-label="Size and weight of this text"
      >
        <span className="font-serif">Aa</span>
        {row.style && <span className="text-xs">{styleLabel(row.style)}</span>}
      </Button>
    );
  }

  return (
    <div className="mt-2 w-full rounded-lg border border-line bg-surface-muted p-3">
      <p className="text-xs text-ink-muted">Only this text, on every page it's on. Other texts keep their type's size and weight.</p>
      <div className="mt-2 grid items-end gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1">
          <span className="flex justify-between text-sm font-medium text-ink">
            Size <span className="text-xs font-normal text-ink-muted">{size}%</span>
          </span>
          <input
            type="range"
            min={60}
            max={140}
            step={5}
            value={size}
            onChange={(event) => setSize(Number(event.target.value))}
            className="w-full cursor-pointer accent-brand"
          />
        </label>
        <SelectInput
          label="Weight"
          value={weight}
          onChange={setWeight}
          options={[{ value: SAME, label: "Same as its type" }, ...WEIGHTS.map((value) => ({ value: String(value), label: WEIGHT_NAMES[value] }))]}
        />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          isPending={saving}
          onPress={() => void save({ size: size === 100 ? undefined : size, weight: weight === SAME ? undefined : Number(weight) })}
        >
          Save
        </Button>
        {row.style && (
          <Button size="sm" variant="ghost" isPending={saving} onPress={() => void save({})}>
            Reset
          </Button>
        )}
        <Button size="sm" variant="ghost" onPress={() => setOpen(false)}>
          Cancel
        </Button>
        {error && <span className="text-xs text-red-700">{error}</span>}
      </div>
    </div>
  );
}
