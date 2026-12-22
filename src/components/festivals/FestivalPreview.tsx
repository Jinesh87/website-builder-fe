import type { CSSProperties } from "react";
import type { FestivalDecoration, FestivalEffect, FestivalRibbon } from "../../api/festivals.ts";
import { DECORATIONS, EFFECTS } from "./festival-presets.ts";

type Props = { form: { greeting: string; message: string; showGreeting: boolean; ribbon: FestivalRibbon; effect: FestivalEffect; decoration: FestivalDecoration; color: string; accent: string } };

/** Dark text on light colours, white on dark ones (same rule as the live site). */
function ink(color: string): string {
  const n = parseInt(color.slice(1), 16);
  const lum = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * lum[0] + 0.7152 * lum[1] + 0.0722 * lum[2] > 0.45 ? "#111827" : "#ffffff";
}

/** Banner colours for each style, the same as the live site. */
function ribbonStyle(ribbon: FestivalRibbon, color: string, accent: string): { box: CSSProperties; mark: string } {
  const edge = `inset 0 -3px 0 ${accent}`;
  if (ribbon === "gradient") return { box: { background: `linear-gradient(90deg,${color},color-mix(in srgb,${color} 60%,${accent}),${color})`, color: ink(color), boxShadow: edge }, mark: accent };
  if (ribbon === "soft") return { box: { background: `color-mix(in srgb,${color} 13%,#fff)`, color: "#111827", boxShadow: `inset 0 -2px 0 ${color}` }, mark: color };
  if (ribbon === "dark") return { box: { background: `radial-gradient(circle at 20% 50%,color-mix(in srgb,${color} 35%,transparent),transparent 45%),radial-gradient(circle at 80% 50%,color-mix(in srgb,${accent} 30%,transparent),transparent 45%),#0f172a`, color: "#fff", boxShadow: edge }, mark: accent };
  if (ribbon === "floating") return { box: { background: color, color: ink(color), borderRadius: 999, margin: "10px auto", width: "fit-content", maxWidth: "calc(100% - 24px)", boxShadow: `0 12px 30px -12px rgba(15,23,42,.45),inset 0 0 0 2px ${accent}` }, mark: accent };
  return { box: { background: color, color: ink(color), boxShadow: edge }, mark: accent };
}

/** A small picture of the greeting banner, with what else will show. */
export default function FestivalPreview({ form }: Props) {
  const extras = [
    form.decoration !== "none" ? DECORATIONS.find((item) => item.value === form.decoration)?.label : null,
    form.effect !== "none" ? EFFECTS.find((item) => item.value === form.effect)?.label : null,
  ].filter(Boolean);
  const look = ribbonStyle(form.ribbon, form.color, form.accent);
  return (
    <div className="overflow-hidden rounded-lg border border-ed-border">
      {form.showGreeting ? (
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2 text-center" style={look.box}>
          <span className="font-bold">
            <span style={{ color: look.mark }}>✦ </span>
            {form.greeting || "Your greeting"}
            <span style={{ color: look.mark }}> ✦</span>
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
