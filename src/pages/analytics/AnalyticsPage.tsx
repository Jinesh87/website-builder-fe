import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { BarChart3 } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import { websitesApi, type WebsiteSummary } from "../../api/websites.ts";
import { useAuth } from "../../auth/auth-context.ts";
import PageHeader from "../../components/app/PageHeader.tsx";
import SearchConsolePanel from "../../components/search-console/SearchConsolePanel.tsx";
import SearchSummaryCard from "../../components/search-console/SearchSummaryCard.tsx";

/**
 * Sidebar → Analytics: Google Search Console numbers for the user's published websites.
 * "All websites" shows one row per site; picking a site shows its full report (?website=<id>).
 */
export default function AnalyticsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "SUPER_ADMIN";
  const [params, setParams] = useSearchParams();
  const selected = params.get("website") ?? "";
  const [sites, setSites] = useState<WebsiteSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    websitesApi
      .list({ pageSize: 100 })
      .then((list) => active && setSites(list.items))
      .catch((err: unknown) => active && setError(errorMessage(err)));
    return () => {
      active = false;
    };
  }, []);

  const choose = (id: string) => setParams(id ? { website: id } : {}, { replace: true });
  const detailsHref = (id: string) => `?website=${id}`;

  return (
    <div className="px-6 py-8 sm:px-8">
      <PageHeader
        title="Analytics"
        description="How your websites do on Google search: clicks, impressions, CTR, average position, keywords and pages."
      />

      {sites && sites.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3 shadow-xs">
          <label htmlFor="analytics-website" className="text-sm font-medium text-ink">
            Filter by website
          </label>
          <select
            id="analytics-website"
            value={selected}
            onChange={(event) => choose(event.target.value)}
            className="min-w-64 rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink"
          >
            <option value="">All websites</option>
            {sites.map((site) => (
              <option key={site.id} value={site.id}>
                {`${site.name}${isAdmin ? ` · ${site.clientName}` : ""}${site.status === "PUBLISHED" ? "" : " (not published)"}`}
              </option>
            ))}
          </select>
          {selected && (
            <button type="button" onClick={() => choose("")} className="text-sm font-medium text-brand hover:underline">
              Show all
            </button>
          )}
        </div>
      )}

      {error && <p className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {!sites && !error && <p className="py-12 text-center text-sm text-ink-muted">Loading…</p>}

      {sites && sites.length === 0 && (
        <div className="mt-8 flex flex-col items-center gap-3 rounded-xl border border-line bg-surface px-6 py-12 text-center shadow-xs">
          <BarChart3 className="size-8 text-ink-muted" aria-hidden />
          <p className="text-sm text-ink-body">Publish a website to see its Google search numbers here.</p>
          {!isAdmin && (
            <Link to="/websites" className="text-sm font-medium text-brand hover:underline">
              Go to my websites
            </Link>
          )}
        </div>
      )}

      {sites && sites.length > 0 && (selected ? <SearchConsolePanel key={selected} websiteId={selected} /> : <SearchSummaryCard detailsHref={detailsHref} />)}
    </div>
  );
}
