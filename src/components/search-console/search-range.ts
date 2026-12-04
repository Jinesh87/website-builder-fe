import type { SearchRange, SearchTotals } from "../../api/search-console.ts";

export const RANGE_PRESETS = [
  { id: "7", label: "Last 7 days", days: 7 },
  { id: "28", label: "Last 28 days", days: 28 },
  { id: "90", label: "Last 3 months", days: 90 },
  { id: "180", label: "Last 6 months", days: 180 },
  { id: "365", label: "Last 12 months", days: 365 },
] as const;

export type RangePresetId = (typeof RANGE_PRESETS)[number]["id"] | "custom";

const day = (date: Date) => date.toISOString().slice(0, 10);

/** The last `days` days up to today (Google fills in the latest 2–3 days later). */
export function presetRange(days: number, today = new Date()): SearchRange {
  const to = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  const from = new Date(to);
  from.setUTCDate(from.getUTCDate() - (days - 1));
  return { from: day(from), to: day(to) };
}

export const formatNumber = (value: number) => new Intl.NumberFormat("en-IN").format(Math.round(value));
export const formatCtr = (ctr: number) => `${(ctr * 100).toFixed(1)}%`;
export const formatPosition = (position: number) => (position > 0 ? position.toFixed(1) : "–");

export function formatDay(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
}

/** The four headline numbers, labelled. */
export function headline(totals: SearchTotals) {
  return [
    { key: "clicks", label: "Total clicks", value: formatNumber(totals.clicks), hint: "Times people clicked your site in Google" },
    { key: "impressions", label: "Total impressions", value: formatNumber(totals.impressions), hint: "Times your site showed in Google results" },
    { key: "ctr", label: "Average CTR", value: formatCtr(totals.ctr), hint: "Clicks ÷ impressions" },
    { key: "position", label: "Average position", value: formatPosition(totals.position), hint: "Where you rank on average (1 = top)" },
  ] as const;
}
