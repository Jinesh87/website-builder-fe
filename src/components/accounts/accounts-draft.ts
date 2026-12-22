import type { AccountsItem, AccountsItemVariant } from "../../api/accounts.ts";

/** Numbers typed into the Accounts forms, and the totals shown while typing. The server works them out again. */

/** An item picked for an invoice or a purchase. */
export type PickedItem = { item: AccountsItem; variant: AccountsItemVariant };

/** Whole units typed; null when it isn't a number of 1 or more. */
export function wholeUnits(text: string): number | null {
  const value = Number(text.trim());
  return Number.isInteger(value) && value >= 1 ? value : null;
}

/** Paise as text for a rupee box: 1050 → "10.50", 1000 → "10". */
export function rupeeText(paise: number | null): string {
  if (paise === null) return "";
  return paise % 100 === 0 ? String(paise / 100) : (paise / 100).toFixed(2);
}

/** What the customer pays for one unit, GST included. */
export function payablePaise(pricePaise: number, gst: { gstPercent: number; priceIncludesGst: boolean }): number {
  return gst.priceIncludesGst ? pricePaise : pricePaise + Math.round((pricePaise * gst.gstPercent) / 100);
}

export type DiscountDraft = { type: "amount" | "percent"; text: string };

/** The discount to send and what it takes off, or an error to show. */
export function readDiscount(
  draft: DiscountDraft,
  subtotalPaise: number,
): { discount: { type: "amount" | "percent"; value: number } | null; paise: number; error: string | null } {
  const text = draft.text.trim();
  if (!text) return { discount: null, paise: 0, error: null };
  const value = Number(text.replace(/[,\s₹]/g, ""));
  if (!Number.isFinite(value) || value < 0) return { discount: null, paise: 0, error: "Enter a number" };
  if (draft.type === "percent") {
    if (value > 100) return { discount: null, paise: 0, error: "At most 100%" };
    return { discount: { type: "percent", value }, paise: Math.round((subtotalPaise * value) / 100), error: null };
  }
  const paise = Math.round(value * 100);
  if (paise > subtotalPaise) return { discount: null, paise: 0, error: "More than the total" };
  return { discount: { type: "amount", value: paise }, paise, error: null };
}

/** A purchase line's cost with its GST on top. */
export function purchaseLinePaise(quantity: number, unitCostPaise: number, gstPercent: number): number {
  const taxable = quantity * unitCostPaise;
  return taxable + Math.round((taxable * gstPercent) / 100);
}

/** Today in India as YYYY-MM-DD. */
export const todayInIndia = () => new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);

/** The day `days` after `day`, both YYYY-MM-DD. */
export function addDays(day: string, days: number): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** The India day (YYYY-MM-DD) of a moment, e.g. when an invoice was made. */
export const dayInIndia = (iso: string) => new Date(new Date(iso).getTime() + 330 * 60_000).toISOString().slice(0, 10);

/** "2026-12-21" → "21 Dec 2026", without shifting the day. */
export function formatDay(day: string): string {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

/** The payment typed on a new bill: how much was handed over, or an error to show. An empty amount is all of it. */
export function readBillPayment(
  draft: { method: string; amount: string; reference: string },
  totalPaise: number,
): { amountPaise: number | null; error: string | null } {
  if (!draft.method || !draft.amount.trim()) return { amountPaise: null, error: null };
  const value = Number(draft.amount.replace(/[,\s₹]/g, ""));
  if (!Number.isFinite(value) || value <= 0) return { amountPaise: null, error: "Enter an amount" };
  const paise = Math.round(value * 100);
  return paise > totalPaise ? { amountPaise: null, error: "More than the total" } : { amountPaise: paise, error: null };
}

/** The day of a date or a moment, in India: "21 Dec 2026". */
export function formatDate(value: string): string {
  return formatDay(value.length === 10 ? value : new Date(Date.parse(value) + 330 * 60_000).toISOString().slice(0, 10));
}
