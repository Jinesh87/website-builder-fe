import type { ProductDetail } from "../../../api/shop.ts";
import DetailsTable from "./DetailsTable.tsx";

/** Rows a building-material product usually has; empty ones are not shown on the website. */
export const SPEC_LABELS = ["Material", "Size", "Finish", "Unit of measurement"];
/** Detail rows with this label are the product page's Applications list (one row per application). */
export const APPLICATION_LABEL = "Application";
const MAX_APPLICATIONS = 8;
/** Details hold at most 20 rows in all. */
const MAX_ROWS = 20;

/**
 * Material Depot template: Technical specifications (label → value rows) and Applications (one per line), both kept
 * in the product's details. "Unit of measurement" (e.g. "Bags, Tonnes") also fills the product page's Unit choice
 * and the cards' "Unit:" line.
 */
export default function ProductSpecsFields({ value, onChange }: { value: ProductDetail[]; onChange: (rows: ProductDetail[]) => void }) {
  const isApp = (row: ProductDetail) => row.label.trim().toLowerCase() === APPLICATION_LABEL.toLowerCase();
  const specs = value.filter((row) => !isApp(row));
  const apps = value.filter(isApp).map((row) => row.value);
  const appRows = (lines: string[]) => lines.map((line) => ({ label: APPLICATION_LABEL, value: line }));
  const appsText = apps.join("\n");
  // Empty lines are kept while typing; the server drops rows without a value when the product is saved.
  const setAppsText = (text: string) => {
    const lines = text.split("\n").slice(0, MAX_APPLICATIONS).map((line) => line.slice(0, 200));
    onChange([...specs, ...appRows(lines)].slice(0, MAX_ROWS));
  };
  return (
    <div className="grid gap-4">
      <DetailsTable
        value={specs}
        onChange={(rows) => onChange([...rows, ...appRows(apps)].slice(0, MAX_ROWS))}
        title="Technical specifications"
        hint="Shown as a table on the product page. Unit of measurement (e.g. Bags, Tonnes) is also the customer's unit choice. Rows left empty are not shown."
        defaults={SPEC_LABELS}
        placeholders={["Material", "PVC"]}
        max={MAX_ROWS - apps.filter(Boolean).length}
      />
      <label className="grid gap-1">
        <span className="text-sm font-medium text-ink">Applications</span>
        <span className="text-xs text-ink-muted">Where the product is used, one per line (up to {MAX_APPLICATIONS}). Shown as a tick list on the product page.</span>
        <textarea
          name="productApplications"
          rows={4}
          value={appsText}
          placeholder={"Interior wiring points\nConcealed service access"}
          onChange={(e) => setAppsText(e.target.value)}
          className="w-full rounded-lg border border-ed-border bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted/50 shadow-ed-xs focus:border-ed-accent focus:outline-none focus:ring-2 focus:ring-ed-accent/15"
        />
      </label>
    </div>
  );
}
