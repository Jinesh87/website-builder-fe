import type { InvoiceDetail } from "../../../api/accounts.ts";
import { rupeeText, type DiscountDraft } from "../accounts-draft.ts";
import { NO_DISCOUNT, typedLine, type SaleLine } from "../documents/use-sale-lines.ts";

/**
 * The saved lines, ready to change, at the prices charged. A line whose item has been deleted since stays, as a
 * typed line with its price and GST, so the invoice doesn't lose it.
 */
export function savedInvoiceLines(invoice: InvoiceDetail): SaleLine[] {
  return invoice.items.map((line): SaleLine => {
    const variant = line.current?.item.variants.find((row) => row.id === line.current?.variantId);
    if (line.current && variant) {
      return { item: line.current.item, variant, quantity: String(line.quantity), unit: line.unit ?? "", price: rupeeText(line.pricePaise) };
    }
    return typedLine({
      description: line.productName,
      detail: line.variantName,
      quantity: String(line.quantity),
      unit: line.unit ?? "",
      price: rupeeText(line.pricePaise),
      gst: String(line.gstPercent),
      priceIncludesGst: line.priceIncludesGst,
    });
  });
}

/** Lines that were items but are no longer in the item list. */
export const goneItems = (invoice: InvoiceDetail) => invoice.items.filter((line) => !line.typed && !line.current);

export function savedInvoiceDiscount(invoice: InvoiceDetail): DiscountDraft {
  const { discount } = invoice;
  if (!discount) return NO_DISCOUNT;
  return { type: discount.type, text: discount.type === "amount" ? rupeeText(discount.value) : String(discount.value) };
}

/** Units the invoice holds of each item, which count as in stock while it is being changed. */
export function heldStock(invoice: InvoiceDetail): Record<string, number> {
  const held: Record<string, number> = {};
  for (const line of invoice.items) {
    if (line.current) held[line.current.variantId] = (held[line.current.variantId] ?? 0) + line.quantity;
  }
  return held;
}

/** How long the customer gets, under the due date: "Due on receipt", "15 days to pay", or none. */
export function dueText(invoiceDay: string, dueOn: string): string {
  if (!dueOn) return "No due date: it won't show as overdue.";
  const days = Math.round((Date.parse(`${dueOn}T00:00:00Z`) - Date.parse(`${invoiceDay}T00:00:00Z`)) / 86_400_000);
  if (days <= 0) return "Due on receipt.";
  return `${days} ${days === 1 ? "day" : "days"} to pay.`;
}
