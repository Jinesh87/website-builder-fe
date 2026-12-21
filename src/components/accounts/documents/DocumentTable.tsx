import { itemLabel } from "../../../api/accounts.ts";
import { formatInr } from "../../shop/shop-format.ts";

type Line = { id: string; productName: string; variantName: string; quantity: number; gstPercent: number; taxablePaise: number; gstPaise: number; totalPaise: number };

/** The lines and totals of a saved invoice or quotation. */
export default function DocumentTable({
  items,
  note,
  taxablePaise,
  gstPaise,
  discountPaise,
  totalPaise,
}: {
  items: Line[];
  note: string | null;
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
                <td className="px-5 py-3 text-ink">{itemLabel(item)}</td>
                <td className="px-3 py-3 text-right tabular-nums text-ink">{item.quantity}</td>
                <td className="px-3 py-3 text-right tabular-nums text-ink-body">{formatInr(item.taxablePaise)}</td>
                <td className="px-3 py-3 text-right tabular-nums text-ink-body">
                  {formatInr(item.gstPaise)} ({item.gstPercent}%)
                </td>
                <td className="px-5 py-3 text-right font-medium tabular-nums text-ink">{formatInr(item.totalPaise)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-4 border-t border-line p-5">
        <p className="max-w-md whitespace-pre-line text-sm text-ink-body">{note}</p>
        <div className="ml-auto text-right text-sm text-ink-muted">
          <p>
            Before GST {formatInr(taxablePaise)} · GST {formatInr(gstPaise)}
          </p>
          {discountPaise > 0 && <p>After a discount of {formatInr(discountPaise)}</p>}
          <p className="mt-1 text-2xl font-semibold tabular-nums text-ink">{formatInr(totalPaise)}</p>
        </div>
      </div>
    </>
  );
}
