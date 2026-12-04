import type { SearchTotals } from "../../api/search-console.ts";
import { formatCtr, formatNumber, formatPosition } from "./search-range.ts";

type Row = SearchTotals & { label: string; href?: string };

/** Keywords or pages with clicks, impressions, CTR and position, most clicks first. */
export default function SearchTable({ title, rows, empty }: { title: string; rows: Row[]; empty: string }) {
  if (rows.length === 0) return <p className="px-5 py-8 text-center text-sm text-ink-muted">{empty}</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-ink-muted">
            <th className="px-5 py-2.5 font-medium">{title}</th>
            <th className="px-3 py-2.5 text-right font-medium">Clicks</th>
            <th className="px-3 py-2.5 text-right font-medium">Impressions</th>
            <th className="px-3 py-2.5 text-right font-medium">CTR</th>
            <th className="px-5 py-2.5 text-right font-medium">Position</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-b border-line last:border-0">
              <td className="max-w-[28rem] truncate px-5 py-2.5 text-ink" title={row.label}>
                {row.href ? (
                  <a href={row.href} target="_blank" rel="noreferrer" className="hover:underline">
                    {row.label}
                  </a>
                ) : (
                  row.label
                )}
              </td>
              <td className="px-3 py-2.5 text-right tabular-nums text-ink">{formatNumber(row.clicks)}</td>
              <td className="px-3 py-2.5 text-right tabular-nums text-ink-body">{formatNumber(row.impressions)}</td>
              <td className="px-3 py-2.5 text-right tabular-nums text-ink-body">{formatCtr(row.ctr)}</td>
              <td className="px-5 py-2.5 text-right tabular-nums text-ink-body">{formatPosition(row.position)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
