import { useEffect, useState } from "react";
import { FlaskConical, Info } from "lucide-react";
import { searchConsoleApi, type SearchRange, type SearchReport } from "../../api/search-console.ts";
import ConnectDomainCard from "./ConnectDomainCard.tsx";
import SearchRangePicker from "./SearchRangePicker.tsx";
import SearchTable from "./SearchTable.tsx";
import SearchTrendChart from "./SearchTrendChart.tsx";
import { headline, presetRange } from "./search-range.ts";

const card = "rounded-xl border border-line bg-surface shadow-xs";

/** Shown instead of numbers when Google has nothing for this website yet. */
function StatusNote({ report }: { report: SearchReport }) {
  const text =
    report.status === "not_configured"
      ? "Google Search Console isn't connected on this server yet. Once Bytezora adds its Google key, the numbers show here automatically."
      : `Google has no search data for ${report.host ?? "this website"} yet. It appears after the site is published and Google has visited it (usually a few days), or once this domain is added to Bytezora's Search Console.`;
  return (
    <div className={`${card} flex gap-3 p-5 text-sm text-ink-body`}>
      <Info className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
      <p>{text}</p>
    </div>
  );
}

/** Website dashboard → "Search": Google clicks, impressions, CTR, position, keywords and pages for a date range. */
export default function SearchConsolePanel({ websiteId }: { websiteId: string }) {
  const [range, setRange] = useState<SearchRange>(() => presetRange(28));
  const [report, setReport] = useState<SearchReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<"queries" | "pages">("queries");
  const [reloads, setReloads] = useState(0);
  const [switching, setSwitching] = useState(false);

  /** Clear (false) or bring back (true) the sample numbers, then reload. */
  const setSample = (show: boolean) => {
    setSwitching(true);
    searchConsoleApi
      .setSample(websiteId, show)
      .then(() => setReloads((n) => n + 1))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Couldn't change sample data."))
      .finally(() => setSwitching(false));
  };

  useEffect(() => {
    let active = true;
    setReport(null);
    setError(null);
    searchConsoleApi
      .report(websiteId, range)
      .then((next) => active && setReport(next))
      .catch((err: unknown) => active && setError(err instanceof Error ? err.message : "Couldn't load Google search data."));
    return () => {
      active = false;
    };
  }, [websiteId, range, reloads]);

  /** Own domain not readable yet: show how to connect it (numbers below, if any, are for the Bytezora address). */
  const connect =
    report && report.status !== "not_configured" && report.customDomain && report.connectEmail && report.host !== report.customDomain
      ? { domain: report.customDomain, email: report.connectEmail }
      : null;

  return (
    <div className="mt-6 flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-ink">Google search performance</h2>
          <p className="text-sm text-ink-muted">
            From Google Search Console{report?.host ? ` for ${report.host}` : ""}. Google's numbers are 2–3 days behind.
          </p>
        </div>
        <SearchRangePicker value={range} onChange={setRange} />
      </div>

      {error && <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {!report && !error && <p className="py-12 text-center text-sm text-ink-muted">Loading Google search data…</p>}
      {connect && (
        <ConnectDomainCard websiteId={websiteId} domain={connect.domain} connectEmail={connect.email} onConnected={() => setReloads((n) => n + 1)} />
      )}
      {report && report.status !== "ok" && !connect && <StatusNote report={report} />}

      {report?.sample && (
        <div className="flex flex-wrap items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <FlaskConical className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p className="min-w-0 flex-1">
            <b>Sample data.</b> These numbers only show how your report will look. Your real Google numbers replace them automatically once Google has data for this website, usually 2–3 days after it is connected.
          </p>
          <button type="button" disabled={switching} onClick={() => setSample(false)} className="rounded-lg border border-amber-400 bg-white px-3 py-1.5 text-xs font-medium text-amber-900 hover:bg-amber-100 disabled:opacity-60">
            {switching ? "Clearing…" : "Clear sample data"}
          </button>
        </div>
      )}
      {report?.sampleHidden && (
        <p className="text-xs text-ink-muted">
          Sample data is cleared for this website.{" "}
          <button type="button" disabled={switching} onClick={() => setSample(true)} className="font-medium text-brand hover:underline">
            Show sample data
          </button>
        </p>
      )}

      {report?.status === "ok" && (
        <>
          <section aria-label="Totals" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {headline(report.totals).map((stat) => (
              <div key={stat.key} className={`${card} p-4`} title={stat.hint}>
                <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">{stat.label}</p>
                <p className="mt-1 text-2xl font-semibold tabular-nums text-ink">{stat.value}</p>
                <p className="mt-0.5 text-xs text-ink-muted">{stat.hint}</p>
              </div>
            ))}
          </section>

          <section className={card} aria-label="Daily trend">
            <h3 className="border-b border-line px-5 py-3 text-sm font-semibold text-ink">Clicks and impressions by day</h3>
            <SearchTrendChart daily={report.daily} />
          </section>

          <section className={card}>
            <div role="tablist" className="flex gap-1 border-b border-line px-3">
              {(["queries", "pages"] as const).map((id) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={view === id}
                  onClick={() => setView(id)}
                  className={`-mb-px border-b-2 px-3 py-3 text-sm ${view === id ? "border-ink font-medium text-ink" : "border-transparent text-ink-muted hover:text-ink"}`}
                >
                  {id === "queries" ? `Search keywords (${report.queries.length})` : `Pages (${report.pages.length})`}
                </button>
              ))}
            </div>
            {view === "queries" ? (
              <SearchTable
                title="Keyword"
                rows={report.queries.map((row) => ({ ...row, label: row.query }))}
                empty="No search keywords for these dates yet."
              />
            ) : (
              <SearchTable
                title="Page"
                rows={report.pages.map((row) => ({ ...row, label: row.page.replace(/^https?:\/\//, ""), href: row.page }))}
                empty="No pages showed in Google for these dates yet."
              />
            )}
          </section>
        </>
      )}
    </div>
  );
}
