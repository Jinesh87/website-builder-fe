import { useState } from "react";

const label = (bucket: string, byMonth: boolean) =>
  new Date(`${byMonth ? `${bucket}-01` : bucket}T00:00:00`).toLocaleDateString("en-IN", byMonth ? { month: "short", year: "2-digit" } : { day: "numeric", month: "short" });

/** New leads per day (or month): thin columns on a baseline, hover for the exact number. */
export default function LeadTrend({ trend, byMonth }: { trend: { bucket: string; count: number }[]; byMonth: boolean }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...trend.map((point) => point.count));
  const total = trend.reduce((sum, point) => sum + point.count, 0);
  if (total === 0) return <p className="py-10 text-center text-sm text-ink-muted">No leads came in during these days.</p>;
  const shown = hover === null ? null : trend[hover];
  const every = Math.ceil(trend.length / 8);
  return (
    <div>
      <p className="h-5 text-sm text-ink-body">
        {shown ? (
          <>
            <span className="font-semibold tabular-nums text-ink">{shown.count}</span> {shown.count === 1 ? "lead" : "leads"} on {label(shown.bucket, byMonth)}
          </>
        ) : (
          <span className="text-ink-muted">Point at a bar to see the day.</span>
        )}
      </p>
      <div className="mt-2 flex h-40 items-end gap-[2px] border-b border-line" onMouseLeave={() => setHover(null)}>
        {trend.map((point, index) => (
          <button
            key={point.bucket}
            type="button"
            aria-label={`${label(point.bucket, byMonth)}: ${point.count}`}
            onMouseEnter={() => setHover(index)}
            onFocus={() => setHover(index)}
            className="flex h-full min-w-0 flex-1 cursor-default items-end"
          >
            <span
              className={`block w-full rounded-t-[4px] transition-colors ${hover === index ? "bg-brand-hover" : "bg-brand"}`}
              style={{ height: `${(point.count / max) * 100}%`, minHeight: point.count ? 3 : 0 }}
            />
          </button>
        ))}
      </div>
      <div className="mt-1.5 flex gap-[2px] text-[10px] text-ink-muted">
        {trend.map((point, index) => (
          <span key={point.bucket} className="min-w-0 flex-1 truncate text-center">
            {index % every === 0 ? label(point.bucket, byMonth) : ""}
          </span>
        ))}
      </div>
    </div>
  );
}
