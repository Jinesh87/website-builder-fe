import { request } from "./http.ts";

export type SearchTotals = { clicks: number; impressions: number; ctr: number; position: number };
export type SearchRange = { from: string; to: string };
/** not_configured: server has no Google key yet. not_verified: Google has no data for this address yet. */
export type SearchStatus = "ok" | "not_configured" | "not_verified";

export type SearchReport = SearchRange & {
  status: SearchStatus;
  host: string | null;
  totals: SearchTotals;
  daily: (SearchTotals & { date: string })[];
  queries: (SearchTotals & { query: string })[];
  pages: (SearchTotals & { page: string })[];
  /** The website's own domain, if it has one. */
  customDomain?: string | null;
  /** Email to add as a user in the owner's own Search Console. */
  connectEmail?: string | null;
  /** Sample numbers (Super Admin switch), shown until Google has real data. */
  sample?: boolean;
  /** Sample data was cleared for this website. */
  sampleHidden?: boolean;
};

export type SearchSummaryRow = { websiteId: string; name: string; host: string | null; status: SearchStatus; totals: SearchTotals; sample?: boolean; sampleHidden?: boolean };

const query = ({ from, to }: SearchRange) => `from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`;

/** Google Search Console numbers (clicks, impressions, CTR, position), per website and date range. */
export const searchConsoleApi = {
  report: (websiteId: string, range: SearchRange) =>
    request<{ report: SearchReport }>(`/websites/${websiteId}/search-console?${query(range)}`).then((data) => data.report),

  /** After the owner connected their domain in Search Console: look again. */
  recheck: (websiteId: string) => request<{ ok: boolean }>(`/websites/${websiteId}/search-console/recheck`, { method: "POST" }),

  /** show=false: "Clear sample data"; show=true: bring it back. */
  setSample: (websiteId: string, show: boolean) =>
    request<{ ok: boolean }>(`/websites/${websiteId}/search-console/sample`, { method: "POST", body: { show } }),

  setAllSamples: (show: boolean) => request<{ ok: boolean }>("/search-console/sample", { method: "POST", body: { show } }),

  summary: (range: SearchRange) =>
    request<{ websites: SearchSummaryRow[] }>(`/search-console/summary?${query(range)}`).then((data) => data.websites),
};
