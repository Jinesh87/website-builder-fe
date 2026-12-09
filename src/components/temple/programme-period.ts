import type { ProgrammePeriod, TempleProgramme } from "../../api/temple-content.ts";

/** The periods a linked programme can count over (India time; the year is the financial year). */
export const PERIOD_OPTIONS: { value: ProgrammePeriod; label: string; short: string }[] = [
  { value: "month", label: "Every month (starts again on the 1st)", short: "this month" },
  { value: "year", label: "Financial year (April to March)", short: "this year" },
  { value: "all", label: "All time (one big goal)", short: "so far" },
];

const IST_OFFSET_MS = 330 * 60_000;

/** "2026-12", "FY2026-27" or "all": the key the offline cash of the current period is kept under (same as the server). */
export function periodKey(period: ProgrammePeriod, now = new Date()): string {
  const ist = new Date(now.getTime() + IST_OFFSET_MS);
  const year = ist.getUTCFullYear();
  const month = ist.getUTCMonth() + 1;
  if (period === "month") return `${year}-${String(month).padStart(2, "0")}`;
  if (period === "year") {
    const fy = month >= 4 ? year : year - 1;
    return `FY${fy}-${String((fy + 1) % 100).padStart(2, "0")}`;
  }
  return "all";
}

/** "Dec 2026" for "2026-12". */
export function monthLabel(key: string): string {
  const [year, month] = key.split("-").map(Number);
  return new Date(Date.UTC(year!, month! - 1, 1)).toLocaleDateString("en-IN", { month: "short", year: "numeric", timeZone: "UTC" });
}

export const rupees = (value: number) => `₹${Math.round(value).toLocaleString("en-IN")}`;

/** "3,200 of 4,000 meals this month", or "₹62,500 of ₹1,00,000 raised" for rupees. */
export function programmeFigure(p: Pick<TempleProgramme, "done" | "target" | "unit">, money = false): string {
  const n = (v: number) => (money ? rupees(v) : v.toLocaleString("en-IN"));
  return `${n(p.done)} of ${n(p.target)}${p.unit.trim() ? ` ${p.unit.trim()}` : ""}`;
}

export const programmePercent = (p: Pick<TempleProgramme, "done" | "target">) =>
  p.target > 0 ? Math.min(100, Math.round((p.done / p.target) * 100)) : 0;
