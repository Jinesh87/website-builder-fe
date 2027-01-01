/** The date ranges report pages offer, picked as India days. */
export const REPORT_RANGES = [
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 3 months" },
  { value: "365", label: "Last 12 months" },
  { value: "custom", label: "Pick dates" },
];

/** "YYYY-MM-DD" in India, `days` ago. */
export function indiaDate(daysAgo = 0): string {
  return new Date(Date.now() + 5.5 * 3600_000 - daysAgo * 86_400_000).toISOString().slice(0, 10);
}

/** The from/to a range choice stands for. */
export function rangeQuery(range: string, from: string, to: string): { from: string; to: string } {
  return range === "custom" ? { from, to } : { from: indiaDate(Number(range) - 1), to: indiaDate() };
}
