import { useState } from "react";
import type { SaleItemInput } from "../../../api/accounts.ts";
import { rupeesToPaise } from "../../shop/pos/pos-cart.ts";
import { payablePaise, readDiscount, rupeeText, wholeUnits, type DiscountDraft, type PickedItem } from "../accounts-draft.ts";

/** An item from the list, with the quantity and price typed for this bill. */
export type ListedLine = PickedItem & { typed?: false; quantity: string; unit: string; price: string };
/** A line typed on the bill (labour, a one-off charge): not in the item list, so no stock. */
export type TypedLine = {
  typed: true;
  key: string;
  description: string;
  detail: string;
  quantity: string;
  unit: string;
  price: string;
  gst: string;
  priceIncludesGst: boolean;
};
export type SaleLine = ListedLine | TypedLine;

/** GST settings a new typed line starts with: the business's usual ones. */
export type TypedLineDefaults = { gstPercent: number; priceIncludesGst: boolean };

export const NO_DISCOUNT: DiscountDraft = { type: "amount", text: "" };

export const lineKey = (line: SaleLine) => (line.typed ? line.key : line.variant.id);

let typedCount = 0;
/** A typed line, empty or as it was saved. */
export function typedLine(fields: Omit<TypedLine, "typed" | "key">): TypedLine {
  typedCount += 1;
  return { typed: true, key: `typed-${typedCount}`, ...fields };
}

/** A whole GST percent of 0 to 100; null otherwise. */
export function gstPercentOf(text: string): number | null {
  return /^\d{1,3}$/.test(text.trim()) && Number(text) <= 100 ? Number(text) : null;
}

/**
 * The items and discount being typed on an invoice or quotation, priced as you type. `held`: units of each variant
 * the invoice being edited already took out of stock, so they count as available again.
 */
export function useSaleLines(
  initial: { lines: SaleLine[]; discount: DiscountDraft } = { lines: [], discount: NO_DISCOUNT },
  checkStock = true,
  held: Record<string, number> = {},
) {
  const [lines, setLines] = useState(initial.lines);
  const [discount, setDiscount] = useState(initial.discount);

  const priced = lines.map((line) => {
    const quantity = wholeUnits(line.quantity);
    const price = rupeesToPaise(line.price);
    const gstPercent = line.typed ? gstPercentOf(line.gst) : line.item.gstPercent;
    const priceIncludesGst = line.typed ? line.priceIncludesGst : line.item.priceIncludesGst;
    const available = line.typed ? 0 : line.variant.quantity + (held[line.variant.id] ?? 0);
    const short = !line.typed && checkStock && line.item.type === "product" && quantity !== null && quantity > available;
    const valid = quantity !== null && price !== null && gstPercent !== null && !short && (!line.typed || line.description.trim() !== "");
    return {
      line,
      key: lineKey(line),
      quantity,
      price,
      available,
      short,
      valid,
      totalPaise: quantity !== null && price !== null && gstPercent !== null ? payablePaise(price, { gstPercent, priceIncludesGst }) * quantity : 0,
    };
  });
  const subtotal = priced.reduce((sum, row) => sum + row.totalPaise, 0);
  const off = readDiscount(discount, subtotal);

  function add(picked: PickedItem) {
    setLines((current) => {
      const index = current.findIndex((line) => !line.typed && line.variant.id === picked.variant.id);
      if (index < 0) return [...current, { ...picked, quantity: "1", unit: picked.item.unit ?? "", price: rupeeText(picked.variant.pricePaise) }];
      return current.map((line, at) => (at === index ? { ...line, quantity: String((wholeUnits(line.quantity) ?? 0) + 1) } : line));
    });
  }

  return {
    priced,
    subtotal,
    off,
    totalPaise: subtotal - off.paise,
    ready: priced.length > 0 && priced.every((row) => row.valid) && !off.error,
    discount,
    setDiscount,
    add,
    addTyped: (defaults: TypedLineDefaults) =>
      setLines((current) => [
        ...current,
        typedLine({ description: "", detail: "", quantity: "1", unit: "", price: "", gst: String(defaults.gstPercent), priceIncludesGst: defaults.priceIncludesGst }),
      ]),
    change: (key: string, patch: Partial<ListedLine> | Partial<TypedLine>) =>
      setLines((current) => current.map((line) => (lineKey(line) === key ? ({ ...line, ...patch } as SaleLine) : line))),
    remove: (key: string) => setLines((current) => current.filter((line) => lineKey(line) !== key)),
    /** The lines to send. Only valid when `ready`. */
    items: (): SaleItemInput[] =>
      priced.map(({ line, quantity, price }) =>
        line.typed
          ? {
              description: line.description.trim(),
              detail: line.detail.trim() || null,
              quantity: quantity!,
              unit: line.unit.trim() || null,
              pricePaise: price!,
              gstPercent: gstPercentOf(line.gst)!,
              priceIncludesGst: line.priceIncludesGst,
            }
          : { variantId: line.variant.id, quantity: quantity!, unit: line.unit.trim() || null, pricePaise: price === line.variant.pricePaise ? null : price },
      ),
  };
}

export type SaleLines = ReturnType<typeof useSaleLines>;
