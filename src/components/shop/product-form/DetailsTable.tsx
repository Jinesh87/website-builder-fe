import { Plus, X } from "lucide-react";
import type { ProductDetail } from "../../../api/shop.ts";

/** Rows a jewellery product usually has; empty ones are not shown on the website. */
export const JEWELLERY_DETAIL_LABELS = ["Jewellery type", "Metal", "Purity", "Gemstone", "Weight", "Size", "Finish", "Colour"];
const MAX = 20;
const input =
  "h-9 w-full rounded-lg border border-ed-border bg-surface px-3 text-sm text-ink placeholder:text-ink-muted/50 shadow-ed-xs focus:border-ed-accent focus:outline-none focus:ring-2 focus:ring-ed-accent/15";

/** Product page details table (Jewellery Brand): label → value rows, e.g. Metal → 18k gold. */
export default function DetailsTable({ value, onChange }: { value: ProductDetail[]; onChange: (rows: ProductDetail[]) => void }) {
  const rows = value.length ? value : JEWELLERY_DETAIL_LABELS.map((label) => ({ label, value: "" }));
  const set = (i: number, patch: Partial<ProductDetail>) => onChange(rows.map((row, j) => (j === i ? { ...row, ...patch } : row)));
  return (
    <div className="grid gap-2">
      <div>
        <span className="text-sm font-medium text-ink">Jewellery details</span>
        <span className="block text-xs text-ink-muted">Shown as a table on the product page. Rows left empty are not shown.</span>
      </div>
      {rows.map((row, i) => (
        <div key={i} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] items-center gap-2">
          <input className={input} aria-label="Detail name" maxLength={40} value={row.label} placeholder="Metal" onChange={(e) => set(i, { label: e.target.value })} />
          <input className={input} aria-label={`${row.label || "Detail"} value`} maxLength={200} value={row.value} placeholder="18k gold" onChange={(e) => set(i, { value: e.target.value })} />
          <button
            type="button"
            aria-label={`Remove ${row.label || "row"}`}
            className="grid size-8 place-items-center rounded-md text-ink-muted hover:bg-canvas hover:text-ed-danger"
            onClick={() => onChange(rows.filter((_, j) => j !== i))}
          >
            <X className="size-4" />
          </button>
        </div>
      ))}
      {rows.length < MAX && (
        <button type="button" className="flex w-fit items-center gap-1 text-sm text-ed-accent hover:underline" onClick={() => onChange([...rows, { label: "", value: "" }])}>
          <Plus className="size-4" /> Add a row
        </button>
      )}
    </div>
  );
}
