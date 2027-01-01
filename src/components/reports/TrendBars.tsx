import { useState } from "react";

export type TrendPoint = { key: string; label: string; value: number; detail?: string };

/** Thin columns on a baseline, one per day, week or month; pointing at one shows its exact figures. */
export default function TrendBars({ points, empty, hint, describe }: { points: TrendPoint[]; empty: string; hint: string; describe: (point: TrendPoint) => string }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...points.map((point) => point.value));
  if (points.every((point) => point.value === 0)) return <p className="py-10 text-center text-sm text-ink-muted">{empty}</p>;
  const shown = hover === null ? null : points[hover];
  const every = Math.ceil(points.length / 8);
  return (
    <div>
      <p className="h-5 text-sm text-ink-body">{shown ? describe(shown) : <span className="text-ink-muted">{hint}</span>}</p>
      <div className="mt-2 flex h-40 items-end gap-[2px] border-b border-line" onMouseLeave={() => setHover(null)}>
        {points.map((point, index) => (
          <button
            key={point.key}
            type="button"
            aria-label={describe(point)}
            onMouseEnter={() => setHover(index)}
            onFocus={() => setHover(index)}
            className="flex h-full min-w-0 flex-1 cursor-default items-end"
          >
            <span
              className={`block w-full rounded-t-[4px] transition-colors ${hover === index ? "bg-brand-hover" : "bg-brand"}`}
              style={{ height: `${(point.value / max) * 100}%`, minHeight: point.value ? 3 : 0 }}
            />
          </button>
        ))}
      </div>
      <div className="mt-1.5 flex gap-[2px] text-[10px] text-ink-muted">
        {points.map((point, index) => (
          <span key={point.key} className="min-w-0 flex-1 truncate text-center">
            {index % every === 0 ? point.label : ""}
          </span>
        ))}
      </div>
    </div>
  );
}
