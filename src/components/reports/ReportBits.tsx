import type { ReactNode } from "react";

/** A headline number with a short caption. */
export function StatTile({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="rounded-xl border border-line bg-surface px-4 py-3.5">
      <p className="text-xs font-medium text-ink-muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums text-ink">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-ink-muted">{hint}</p>}
    </div>
  );
}

export function ReportCard({ title, children, note }: { title: string; children: ReactNode; note?: string }) {
  return (
    <section className="rounded-xl border border-line bg-surface p-4">
      <h3 className="text-sm font-semibold text-ink">{title}</h3>
      {note && <p className="mt-0.5 text-xs text-ink-muted">{note}</p>}
      <div className="mt-3">{children}</div>
    </section>
  );
}

/** One measure per row: label, a thin bar scaled to the largest row, and the number in text ink. */
export function BarList({ rows, empty }: { rows: { key: string; label: ReactNode; value: number; detail?: string }[]; empty: string }) {
  const max = Math.max(1, ...rows.map((row) => row.value));
  if (rows.every((row) => row.value === 0)) return <p className="py-6 text-center text-sm text-ink-muted">{empty}</p>;
  return (
    <ul className="space-y-2.5">
      {rows.map((row) => (
        <li key={row.key} className="group grid grid-cols-[8.5rem_1fr_auto] items-center gap-3 text-sm" title={row.detail}>
          <span className="truncate text-ink-body">{row.label}</span>
          <span className="h-2 rounded-full bg-canvas">
            <span className="block h-2 rounded-full bg-brand transition-opacity group-hover:opacity-80" style={{ width: `${(row.value / max) * 100}%`, minWidth: row.value ? 6 : 0 }} />
          </span>
          <span className="w-16 text-right tabular-nums text-ink">
            {row.value}
            {row.detail && <span className="sr-only"> ({row.detail})</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}
