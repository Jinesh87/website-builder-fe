import type { FestivalDecoration, FestivalEffect } from "../../api/festivals.ts";
import { DECORATIONS, EFFECTS } from "./festival-presets.ts";

type Props = { form: { greeting: string; message: string; showGreeting: boolean; effect: FestivalEffect; decoration: FestivalDecoration; color: string; accent: string } };

/** Dark text on light colours, white on dark ones (same rule as the live site). */
function ink(color: string): string {
  const n = parseInt(color.slice(1), 16);
  const lum = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * lum[0] + 0.7152 * lum[1] + 0.0722 * lum[2] > 0.45 ? "#111827" : "#ffffff";
}

/** A small picture of the greeting banner, with what else will show. */
export default function FestivalPreview({ form }: Props) {
  const extras = [
    form.decoration !== "none" ? DECORATIONS.find((item) => item.value === form.decoration)?.label : null,
    form.effect !== "none" ? EFFECTS.find((item) => item.value === form.effect)?.label : null,
  ].filter(Boolean);
  return (
    <div className="overflow-hidden rounded-lg border border-ed-border">
      {form.showGreeting ? (
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2 text-center" style={{ background: form.color, color: ink(form.color), boxShadow: `inset 0 -3px 0 ${form.accent}` }}>
          <span className="font-bold">
            <span style={{ color: form.accent }}>✦ </span>
            {form.greeting || "Your greeting"}
            <span style={{ color: form.accent }}> ✦</span>
          </span>
          {form.message && <span className="text-sm opacity-90">{form.message}</span>}
        </div>
      ) : (
        <div className="px-4 py-2 text-center text-sm text-ink-muted">No greeting banner</div>
      )}
      <div className="bg-surface-muted/20 px-4 py-1.5 text-xs text-ink-muted">{extras.length ? `Also on the page: ${extras.join(" · ")}` : "No decoration or effect"}</div>
    </div>
  );
}
