import { useState } from "react";
import { rupeesToPaise } from "../../shop/pos/pos-cart.ts";
import { payablePaise, readDiscount, rupeeText, wholeUnits, type DiscountDraft, type PickedItem } from "../accounts-draft.ts";

export type SaleLine = PickedItem & { quantity: string; price: string };
export const NO_DISCOUNT: DiscountDraft = { type: "amount", text: "" };

/** The items and discount being typed on an invoice or quotation, priced as you type. */
export function useSaleLines(initial: { lines: SaleLine[]; discount: DiscountDraft } = { lines: [], discount: NO_DISCOUNT }, checkStock = true) {
  const [lines, setLines] = useState(initial.lines);
  const [discount, setDiscount] = useState(initial.discount);

  const priced = lines.map((line) => {
    const quantity = wholeUnits(line.quantity);
    const price = rupeesToPaise(line.price);
    return {
      line,
      quantity,
      price,
      short: checkStock && line.item.type === "product" && quantity !== null && quantity > line.variant.quantity,
      totalPaise: quantity !== null && price !== null ? payablePaise(price, line.item) * quantity : 0,
    };
  });
  const subtotal = priced.reduce((sum, row) => sum + row.totalPaise, 0);
  const off = readDiscount(discount, subtotal);

  function add(picked: PickedItem) {
    setLines((current) => {
      const index = current.findIndex((line) => line.variant.id === picked.variant.id);
      if (index < 0) return [...current, { ...picked, quantity: "1", price: rupeeText(picked.variant.pricePaise) }];
      return current.map((line, at) => (at === index ? { ...line, quantity: String((wholeUnits(line.quantity) ?? 0) + 1) } : line));
    });
  }

  return {
    priced,
    subtotal,
    off,
    totalPaise: subtotal - off.paise,
    ready: priced.length > 0 && priced.every((row) => row.quantity !== null && row.price !== null && !row.short) && !off.error,
    discount,
    setDiscount,
    add,
    change: (variantId: string, patch: Partial<SaleLine>) =>
      setLines((current) => current.map((line) => (line.variant.id === variantId ? { ...line, ...patch } : line))),
    remove: (variantId: string) => setLines((current) => current.filter((line) => line.variant.id !== variantId)),
    /** The lines to send. Only valid when `ready`. */
    items: () =>
      priced.map(({ line, quantity, price }) => ({
        variantId: line.variant.id,
        quantity: quantity!,
        pricePaise: price === line.variant.pricePaise ? null : price,
      })),
  };
}

export type SaleLines = ReturnType<typeof useSaleLines>;
