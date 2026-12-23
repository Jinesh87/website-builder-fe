import { Check } from "lucide-react";
import { PRESET_PALETTES, TEMPLE_DESIGN_MARK, isHexColour, paletteShades, type DesignColors } from "../../../site-kit/design-palettes.ts";
import type { ThemeSettings } from "../../../site-kit/types.ts";
import { ColorField, FormGroup } from "./fields.tsx";

/** True for Temple Connect websites (their header carries the darshan-hours mark). */
export const hasTempleDesign = (header: unknown) => JSON.stringify(header ?? null).includes(TEMPLE_DESIGN_MARK);

type Palette = ThemeSettings["designPalette"];
const ORIGINAL: DesignColors = { main: "#7a1526", accent: "#d6a23c" };
const CHOICES: { value: Palette; label: string; colors: DesignColors; bg: string }[] = [
  { value: undefined, label: "Original (maroon & gold)", colors: ORIGINAL, bg: "#fbf6ec" },
  ...(Object.entries(PRESET_PALETTES) as [Exclude<Palette, undefined | "custom">, (typeof PRESET_PALETTES)["green"]][]).map(([value, p]) => ({
    value,
    label: p.label,
    colors: { main: p.main, accent: p.accent },
    bg: paletteShades(p).bg,
  })),
];

/** #rrggbb from what the colour picker gives (#rgb, #rrggbb or rgb()); "" when it isn't a colour. */
function toHex(value: string): string {
  const v = value.trim();
  if (/^#[0-9a-f]{6}$/i.test(v)) return v.toLowerCase();
  if (/^#[0-9a-f]{3}$/i.test(v)) return `#${[...v.slice(1)].map((c) => c + c).join("")}`.toLowerCase();
  const m = v.match(/^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i);
  return m ? `#${m.slice(1, 4).map((n) => Number(n).toString(16).padStart(2, "0")).join("")}` : "";
}

function Swatch({ bg, colors }: { bg: string; colors: DesignColors }) {
  return (
    <span className="flex h-7 items-end gap-1 rounded p-1" style={{ background: bg }} aria-hidden>
      <span className="h-4 w-6 rounded-sm" style={{ background: colors.main }} />
      <span className="h-3 w-3 rounded-sm" style={{ background: colors.accent }} />
    </span>
  );
}

/** Theme setting (Temple Connect only): switch the whole design's colours; switching back restores them exactly. */
export function DesignPaletteField({ theme, onChange }: { theme: ThemeSettings; onChange: (theme: ThemeSettings) => void }) {
  const own = theme.designColors ?? ORIGINAL;
  const pick = (value: Palette, colors?: DesignColors) => {
    const { designPalette: _old, designColors: _oldColors, ...rest } = theme;
    if (!value) return onChange(rest);
    onChange({ ...rest, designPalette: value, ...(value === "custom" ? { designColors: colors ?? own } : {}) });
  };
  const setOwn = (patch: Partial<DesignColors>) => {
    const next = { ...own, ...patch };
    if (isHexColour(next.main) && isHexColour(next.accent)) pick("custom", next);
  };
  const custom = theme.designPalette === "custom";
  return (
    <FormGroup
      title="Temple colours"
      description="Changes the colours of the whole website. Your text, pictures and pages stay the same, and you can switch back to the original at any time."
    >
      <div className="grid grid-cols-2 gap-2">
        {[...CHOICES, { value: "custom" as Palette, label: "Your own colours", colors: own, bg: paletteShades(own).bg }].map((choice) => {
          const on = theme.designPalette === choice.value;
          return (
            <button
              key={choice.label}
              type="button"
              aria-pressed={on}
              onClick={() => pick(choice.value)}
              className={`relative rounded-md border p-1.5 text-left ${on ? "border-brand ring-2 ring-brand/20" : "border-line hover:border-brand"}`}
            >
              <Swatch bg={choice.bg} colors={choice.colors} />
              <span className="mt-1 block truncate text-xs text-ink">{choice.label}</span>
              {on && <Check className="absolute right-1.5 top-1.5 size-3.5 text-brand" aria-hidden />}
            </button>
          );
        })}
      </div>
      {custom && (
        <div className="mt-3 grid gap-2 rounded-md border border-line p-2">
          <ColorField
            label="Main colour"
            value={own.main}
            fallback={ORIGINAL.main}
            onChange={(value) => toHex(value) && setOwn({ main: toHex(value) })}
            hint="Header bar, buttons, headings and the footer. A deep colour reads best."
          />
          <ColorField
            label="Highlight colour"
            value={own.accent}
            fallback={ORIGINAL.accent}
            onChange={(value) => toHex(value) && setOwn({ accent: toHex(value) })}
            hint="Small labels, lines and the footer links (like the gold in the original)."
          />
          <p className="text-xs text-muted">The light backgrounds and text colours are made from these two automatically.</p>
        </div>
      )}
    </FormGroup>
  );
}
