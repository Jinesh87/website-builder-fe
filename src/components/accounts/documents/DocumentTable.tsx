import type { LineAmounts } from "../../../api/accounts.ts";
import { quantityText } from "./units.tsx";
import { formatInr } from "../../shop/shop-format.ts";

type Line = { id: string; productName: string; variantName: string; quantity: number; unit?: string | null; gstPercent: number; beforeDiscount: LineAmounts };

/**
 * The lines and totals of a saved invoice or quotation. Lines show their own price; a discount on the whole
 * document is its own row, and the GST under it is what is charged after the discount.
 */
export default function DocumentTable({
  items,
  note,
  subtotalPaise,
  taxablePaise,
  gstPaise,
  discountPaise,
  totalPaise,
}: {
  items: Line[];
  note: string | null;
  subtotalPaise: number;
  taxablePaise: number;
  gstPaise: number;
  discountPaise: number;
  totalPaise: number;
}) {
  return (
    <>
      <div className="overflow-x-auto border-t border-line">
        <table className="w-full min-w-[36rem] text-left text-sm">
          <thead>
            <tr className="border-b border-line text-xs text-ink-muted">
              <th className="px-5 py-2 font-medium">Item</th>
              <th className="px-3 py-2 text-right font-medium">Quantity</th>
              <th className="px-3 py-2 text-right font-medium">Before GST</th>
              <th className="px-3 py-2 text-right font-medium">GST</th>
              <th className="px-5 py-2 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {items.map((item) => (
              <tr key={item.id}>
                <td className="px-5 py-3 text-ink">
                  {item.productName}
                  {item.variantName && item.variantName !== "Standard" && <span className="block text-xs text-ink-muted">{item.variantName}</span>}
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums text-ink">{quantityText(item.quantity, item.unit)}</td>
                <td className="px-3 py-3 text-right tabular-nums text-ink-body">{formatInr(item.beforeDiscount.taxablePaise)}</td>
                <td className="px-3 py-3 text-right tabular-nums text-ink-body">
                  {formatInr(item.beforeDiscount.gstPaise)} ({item.gstPercent}%)
                </td>
                <td className="px-5 py-3 text-right font-medium tabular-nums text-ink">{formatInr(item.beforeDiscount.totalPaise)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-4 border-t border-line p-5">
        <p className="max-w-md whitespace-pre-line text-sm text-ink-body">{note}</p>
        <dl className="ml-auto grid min-w-60 grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-sm text-ink-muted">
          {discountPaise > 0 && (
            <>
              <Amount label="Subtotal" paise={subtotalPaise} />
              <Amount label="Discount" paise={-discountPaise} />
            </>
          )}
          <Amount label="Taxable value" paise={taxablePaise} />
          <Amount label="GST" paise={gstPaise} />
          <dt className="mt-1 self-end border-t border-line pt-2 text-ink">Total</dt>
          <dd className="mt-1 border-t border-line pt-2 text-right text-2xl font-semibold tabular-nums text-ink">{formatInr(totalPaise)}</dd>
        </dl>
      </div>
    </>
  );
}

function Amount({ label, paise }: { label: string; paise: number }) {
  return (
    <>
      <dt>{label}</dt>
      <dd className="text-right tabular-nums text-ink-body">{paise < 0 ? `−${formatInr(-paise)}` : formatInr(paise)}</dd>
    </>
  );
}
