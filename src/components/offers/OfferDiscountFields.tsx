import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import type { OfferAppliesTo } from "../../api/offers.ts";
import { shopApi, type ShopCategory } from "../../api/shop.ts";

export type DiscountForm = {
  /** "" = no discount (the offer is only an announcement). */
  discountPercent: string;
  appliesTo: OfferAppliesTo;
  categoryIds: string[];
  productIds: string[];
};

const SCOPES: { value: OfferAppliesTo; label: string }[] = [
  { value: "all", label: "All products" },
  { value: "categories", label: "Some categories" },
  { value: "products", label: "Some products" },
];

const inputClass = "h-10 w-full rounded-lg border border-ed-border bg-surface px-3 text-sm font-normal text-ink";

type Props = {
  websiteId: string;
  value: DiscountForm;
  onChange: (next: DiscountForm) => void;
};

function toggle(ids: string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
}

/** "% off" for the shop's products while the offer runs: everything, some categories or picked products. */
export default function OfferDiscountFields({ websiteId, value, onChange }: Props) {
  const on = value.discountPercent !== "";
  const set = (patch: Partial<DiscountForm>) => onChange({ ...value, ...patch });

  return (
    <div className="rounded-lg border border-ed-border p-3">
      <label className="flex items-center gap-2 text-sm font-medium text-ink">
        <input type="checkbox" className="size-4 accent-brand" checked={on} onChange={(e) => set({ discountPercent: e.target.checked ? "10" : "" })} />
        Give a discount on products while the offer runs
      </label>
      <p className="mt-1 text-xs text-ink-muted">
        Prices drop by themselves at the start time and go back at the end. Shoppers see the old price struck through. In-store (POS) prices stay the same.
      </p>

      {on && (
        <div className="mt-3 space-y-3">
          <label className="block w-40">
            <span className="mb-1 block text-sm font-medium text-ink">Discount</span>
            <span className="relative block">
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={90}
                className={`${inputClass} pr-12`}
                value={value.discountPercent}
                onChange={(e) => set({ discountPercent: e.target.value.replace(/\D/g, "").slice(0, 2) })}
                aria-label="Discount percent"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-ink-muted">% off</span>
            </span>
          </label>

          <div>
            <span className="mb-1 block text-sm font-medium text-ink">On</span>
            <div className="flex flex-wrap gap-2">
              {SCOPES.map((scope) => (
                <button
                  key={scope.value}
                  type="button"
                  aria-pressed={value.appliesTo === scope.value}
                  onClick={() => set({ appliesTo: scope.value })}
                  className={`rounded-full border px-3 py-1.5 text-sm transition ${value.appliesTo === scope.value ? "border-brand bg-brand-soft font-semibold text-ink ring-1 ring-brand" : "border-ed-border text-ink-muted hover:border-ink-muted"}`}
                >
                  {scope.label}
                </button>
              ))}
            </div>
          </div>

          {value.appliesTo === "categories" && (
            <CategoryPicker websiteId={websiteId} selected={value.categoryIds} onToggle={(id) => set({ categoryIds: toggle(value.categoryIds, id) })} />
          )}
          {value.appliesTo === "products" && (
            <ProductPicker websiteId={websiteId} selected={value.productIds} onToggle={(id) => set({ productIds: toggle(value.productIds, id) })} />
          )}
        </div>
      )}
    </div>
  );
}

function CategoryPicker({ websiteId, selected, onToggle }: { websiteId: string; selected: string[]; onToggle: (id: string) => void }) {
  const [categories, setCategories] = useState<ShopCategory[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    shopApi.categories(websiteId).then(setCategories, () => setFailed(true));
  }, [websiteId]);

  if (failed) return <p className="text-sm text-danger">Couldn't load the shop's categories.</p>;
  if (!categories) return <p className="text-sm text-ink-muted">Loading categories…</p>;
  if (categories.length === 0) return <p className="text-sm text-ink-muted">This shop has no categories yet. Add them in Shop → Categories.</p>;
  return (
    <div className="max-h-48 space-y-1 overflow-y-auto rounded-lg border border-ed-border p-2">
      {categories.map((category) => (
        <label key={category.id} className="flex items-center gap-2 rounded px-1 py-1 text-sm text-ink hover:bg-surface-muted">
          <input type="checkbox" className="size-4 accent-brand" checked={selected.includes(category.id)} onChange={() => onToggle(category.id)} />
          {category.name}
        </label>
      ))}
    </div>
  );
}

function ProductPicker({ websiteId, selected, onToggle }: { websiteId: string; selected: string[]; onToggle: (id: string) => void }) {
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState<{ id: string; name: string }[] | null>(null);
  const [names, setNames] = useState<Record<string, string>>({});
  const [failed, setFailed] = useState(false);

  // Names of already-picked products, so they show even when they aren't in the current search.
  useEffect(() => {
    if (selected.length === 0) return;
    shopApi
      .products(websiteId, { ids: selected.slice(0, 50), pageSize: 50 })
      .then((page) => setNames((current) => ({ ...current, ...Object.fromEntries(page.products.map((p) => [p.id, p.name])) })))
      .catch(() => undefined);
    // Only on open: later picks add their own names.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [websiteId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      shopApi
        // The products API takes page sizes of 10, 20 or 50.
        .products(websiteId, { search: search.trim() || undefined, pageSize: 50 })
        .then((page) => {
          setFailed(false);
          setRows(page.products.map((p) => ({ id: p.id, name: p.name })));
        })
        .catch(() => {
          setFailed(true);
          setRows([]);
        });
    }, 250);
    return () => clearTimeout(timer);
  }, [websiteId, search]);

  const pick = (row: { id: string; name: string }) => {
    setNames((current) => ({ ...current, [row.id]: row.name }));
    onToggle(row.id);
  };

  return (
    <div className="space-y-2">
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selected.map((id) => (
            <button key={id} type="button" onClick={() => onToggle(id)} className="rounded-full bg-brand-soft px-2.5 py-1 text-xs text-ink" aria-label={`Remove ${names[id] ?? "product"}`}>
              {names[id] ?? "Product"} ×
            </button>
          ))}
        </div>
      )}
      <span className="relative block">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
        <input className={`${inputClass} pl-9`} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products" aria-label="Search products" />
      </span>
      <div className="max-h-48 space-y-1 overflow-y-auto rounded-lg border border-ed-border p-2">
        {!rows && <p className="px-1 text-sm text-ink-muted">Loading products…</p>}
        {failed && <p className="px-1 text-sm text-danger">Couldn't load the shop's products. Try again.</p>}
        {!failed && rows?.length === 0 && <p className="px-1 text-sm text-ink-muted">No products found.</p>}
        {rows?.map((row) => (
          <label key={row.id} className="flex items-center gap-2 rounded px-1 py-1 text-sm text-ink hover:bg-surface-muted">
            <input type="checkbox" className="size-4 accent-brand" checked={selected.includes(row.id)} onChange={() => pick(row)} />
            {row.name}
          </label>
        ))}
      </div>
    </div>
  );
}
