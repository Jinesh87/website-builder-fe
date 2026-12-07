import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { searchConsoleApi, type SearchRange, type SearchSummaryRow } from "../../api/search-console.ts";
import SearchRangePicker from "./SearchRangePicker.tsx";
import { formatCtr, formatNumber, formatPosition, presetRange } from "./search-range.ts";

/** Google search totals for each published website, with a date filter (client dashboard and Analytics page). */
export default function SearchSummaryCard({ detailsHref = (id: string) => `/websites/${id}?tab=search` }: { detailsHref?: (websiteId: string) => string }) {
  const [range, setRange] = useState<SearchRange>(() => presetRange(28));
  const [rows, setRows] = useState<SearchSummaryRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [reloads, setReloads] = useState(0);
  const [switching, setSwitching] = useState(false);

  const setAll = (show: boolean) => {
    setSwitching(true);
    searchConsoleApi
      .setAllSamples(show)
      .then(() => setReloads((n) => n + 1))
      .catch(() => setFailed(true))
      .finally(() => setSwitching(false));
  };

  useEffect(() => {
    let active = true;
    setRows(null);
    setFailed(false);
    searchConsoleApi
      .summary(range)
      .then((next) => active && setRows(next))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [range, reloads]);

  if (rows && rows.length === 0) return null;
  const notConnected = rows !== null && rows.every((row) => row.status === "not_configured");
  const anySample = rows?.some((row) => row.sample) ?? false;
  const anyHidden = rows?.some((row) => row.sampleHidden) ?? false;

  return (
    <section aria-labelledby="search-summary" className="mt-8 rounded-xl border border-line bg-surface shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
        <h2 id="search-summary" className="flex items-center gap-2 text-sm font-semibold text-ink">
          <Search className="size-4 text-brand" aria-hidden /> Google search performance
        </h2>
        <SearchRangePicker value={range} onChange={setRange} />
      </div>
      {failed && <p className="px-5 py-6 text-sm text-red-700">Couldn't load Google search data. Try again later.</p>}
      {!rows && !failed && <p className="px-5 py-6 text-sm text-ink-muted">Loading…</p>}
      {notConnected && (
        <p className="px-5 py-6 text-sm text-ink-body">Google Search Console isn't connected yet. Your numbers will show here once it is.</p>
      )}
      {anySample && !notConnected && (
        <div className="flex flex-wrap items-center gap-3 border-b border-line bg-amber-50 px-5 py-2.5 text-xs text-amber-900">
          <p className="min-w-0 flex-1">
            Rows marked <b>Sample data</b> show how the report will look. Real Google numbers replace them automatically once Google has data (usually 2–3 days after connecting).
          </p>
          <button type="button" disabled={switching} onClick={() => setAll(false)} className="rounded-lg border border-amber-400 bg-white px-3 py-1 font-medium hover:bg-amber-100 disabled:opacity-60">
            {switching ? "Clearing…" : "Clear sample data"}
          </button>
        </div>
      )}
      {!anySample && anyHidden && !notConnected && (
        <p className="border-b border-line px-5 py-2.5 text-xs text-ink-muted">
          Sample data is cleared.{" "}
          <button type="button" disabled={switching} onClick={() => setAll(true)} className="font-medium text-brand hover:underline">
            Show sample data
          </button>
        </p>
      )}
      {rows && !notConnected && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-ink-muted">
                <th className="px-5 py-2.5 font-medium">Website</th>
                <th className="px-3 py-2.5 text-right font-medium">Clicks</th>
                <th className="px-3 py-2.5 text-right font-medium">Impressions</th>
                <th className="px-3 py-2.5 text-right font-medium">CTR</th>
                <th className="px-3 py-2.5 text-right font-medium">Position</th>
                <th className="px-5 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.websiteId} className="border-b border-line last:border-0">
                  <td className="px-5 py-2.5">
                    <span className="flex items-center gap-2 font-medium text-ink">
                      {row.name}
                      {row.sample && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800">Sample data</span>}
                    </span>
                    <span className="block text-xs text-ink-muted">{row.host}</span>
                  </td>
                  {row.status === "ok" ? (
                    <>
                      <td className="px-3 py-2.5 text-right tabular-nums text-ink">{formatNumber(row.totals.clicks)}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-ink-body">{formatNumber(row.totals.impressions)}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-ink-body">{formatCtr(row.totals.ctr)}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-ink-body">{formatPosition(row.totals.position)}</td>
                    </>
                  ) : (
                    <td colSpan={4} className="px-3 py-2.5 text-right text-xs text-ink-muted">
                      No Google data yet
                    </td>
                  )}
                  <td className="px-5 py-2.5 text-right">
                    <Link to={detailsHref(row.websiteId)} className="text-sm font-medium text-brand hover:underline">
                      Details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
