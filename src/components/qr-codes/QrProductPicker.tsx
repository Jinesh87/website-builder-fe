import { useEffect, useState } from "react";
import { Spinner } from "@heroui/react";
import { Search } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import { shopApi, type ShopProduct } from "../../api/shop.ts";

/** Search the shop's products and pick one for the QR code to open. */
export default function QrProductPicker({
  websiteId,
  selectedSlug,
  onPick,
}: {
  websiteId: string;
  selectedSlug: string | null;
  onPick: (product: ShopProduct) => void;
}) {
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState<ShopProduct[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      shopApi
        .products(websiteId, { search: search.trim() || undefined, pageSize: 10 })
        .then((page) => !cancelled && (setProducts(page.products), setError(null)))
        .catch((err: unknown) => !cancelled && setError(errorMessage(err)));
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [websiteId, search]);

  return (
    <div className="space-y-2">
      <label className="relative block">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search your products"
          aria-label="Search products"
          className="h-10 w-full rounded-lg border border-ed-border bg-surface pl-9 pr-3 text-sm text-ink focus:border-ed-accent focus:outline-none focus:ring-2 focus:ring-ed-accent/15"
        />
      </label>
      {error && <p className="text-xs text-ed-danger">{error}</p>}
      {!products && !error && <Spinner size="sm" />}
      {products && products.length === 0 && <p className="text-sm text-ink-muted">No products found.</p>}
      {products && products.length > 0 && (
        <ul className="max-h-64 divide-y divide-line overflow-y-auto rounded-lg border border-line">
          {products.map((product) => {
            const active = product.slug === selectedSlug;
            return (
              <li key={product.id}>
                <button
                  type="button"
                  onClick={() => onPick(product)}
                  aria-pressed={active}
                  className={`flex w-full items-center gap-3 px-3 py-2 text-left text-sm ${active ? "bg-brand-soft" : "hover:bg-canvas"}`}
                >
                  {product.images[0] ? (
                    <img src={product.images[0].url} alt="" className="size-9 rounded object-cover" />
                  ) : (
                    <span className="size-9 rounded bg-canvas" />
                  )}
                  <span className="flex-1 truncate text-ink">{product.name}</span>
                  {!product.listed && <span className="text-xs text-ink-muted">Hidden</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
