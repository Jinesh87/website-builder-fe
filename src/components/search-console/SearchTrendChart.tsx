import type { SearchReport } from "../../api/search-console.ts";
import { formatDay, formatNumber } from "./search-range.ts";

const WIDTH = 720;
const HEIGHT = 200;
const PAD = { top: 12, right: 12, bottom: 24, left: 12 };

function path(values: number[], max: number): string {
  const innerW = WIDTH - PAD.left - PAD.right;
  const innerH = HEIGHT - PAD.top - PAD.bottom;
  const step = values.length > 1 ? innerW / (values.length - 1) : 0;
  return values
    .map((value, i) => `${i === 0 ? "M" : "L"}${(PAD.left + i * step).toFixed(1)},${(PAD.top + innerH - (max ? value / max : 0) * innerH).toFixed(1)}`)
    .join(" ");
}

/** Clicks and impressions per day; each line on its own scale so both stay readable. */
export default function SearchTrendChart({ daily }: { daily: SearchReport["daily"] }) {
  if (daily.length === 0) return null;
  const clicks = daily.map((day) => day.clicks);
  const impressions = daily.map((day) => day.impressions);
  const first = daily[0]!.date;
  const last = daily[daily.length - 1]!.date;

  return (
    <figure className="px-5 py-4">
      <div className="mb-2 flex flex-wrap gap-4 text-xs text-ink-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded bg-[#2563eb]" aria-hidden /> Clicks (max {formatNumber(Math.max(...clicks))})
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded bg-[#7c3aed]" aria-hidden /> Impressions (max {formatNumber(Math.max(...impressions))})
        </span>
      </div>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="h-48 w-full" role="img" aria-label="Clicks and impressions by day">
        <line x1={PAD.left} x2={WIDTH - PAD.right} y1={HEIGHT - PAD.bottom} y2={HEIGHT - PAD.bottom} stroke="currentColor" className="text-line" />
        <path d={path(impressions, Math.max(...impressions))} fill="none" stroke="#7c3aed" strokeWidth={2} strokeLinejoin="round" />
        <path d={path(clicks, Math.max(...clicks))} fill="none" stroke="#2563eb" strokeWidth={2} strokeLinejoin="round" />
        <text x={PAD.left} y={HEIGHT - 6} fontSize="11" className="fill-ink-muted">
          {formatDay(first)}
        </text>
        <text x={WIDTH - PAD.right} y={HEIGHT - 6} fontSize="11" textAnchor="end" className="fill-ink-muted">
          {formatDay(last)}
        </text>
      </svg>
    </figure>
  );
}
