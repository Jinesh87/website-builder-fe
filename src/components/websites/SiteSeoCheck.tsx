import { useEffect, useMemo, useState } from "react";
import { Button } from "@heroui/react";
import { CheckCircle2, SearchCheck, Sparkles } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import { pricesHidden, shopApi, type ShopProduct } from "../../api/shop.ts";
import { productSeoApi } from "../../api/shop-product-seo.ts";
import { formatPaise } from "../../api/wallet.ts";
import { websitesApi, type WebsiteDetail, type WebsitePage } from "../../api/websites.ts";
import CommonModal from "../ui/CommonModal.tsx";
import { checkSeo, seoItems, type SeoCheckRow } from "./site-seo-check.ts";

export type PageSeoPatch = { seoTitle: string; seoDescription: string; seoKeywords?: string[] };

type Props = {
  website: WebsiteDetail;
  /** The editor's pages, so fixes show at once and save with the rest of the draft. */
  pages: WebsitePage[];
  onApplyPage: (pageId: string, patch: PageSeoPatch) => void;
};

type Suggestion = PageSeoPatch & { keywords: string[] };

/** Most products a check loads (four pages of 50). */
const PRODUCT_PAGES = 4;

async function loadProducts(websiteId: string): Promise<ShopProduct[]> {
  const all: ShopProduct[] = [];
  for (let page = 1; page <= PRODUCT_PAGES; page++) {
    const result = await shopApi.products(websiteId, { page, pageSize: 50 });
    all.push(...result.products);
    if (all.length >= result.total) break;
  }
  return all;
}

/** "Check whole site": every page and product with missing, too long or repeated SEO, and AI fixes to review. */
export default function SiteSeoCheck({ website, pages, onApplyPage }: Props) {
  const [open, setOpen] = useState(false);
  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [onlyProblems, setOnlyProblems] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<Record<string, Suggestion>>({});
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open || !website.shopEnabled) return;
    let cancelled = false;
    setLoading(true);
    setLoadError(null);
    loadProducts(website.id)
      .then((list) => !cancelled && setProducts(list))
      .catch((error) => !cancelled && setLoadError(errorMessage(error)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [open, website.id, website.shopEnabled]);

  const rows = useMemo(() => checkSeo(seoItems(pages, products)), [pages, products]);
  const problems = rows.filter((row) => row.issues.length > 0).length;
  const shown = onlyProblems ? rows.filter((row) => row.issues.length > 0 || suggestions[row.id]) : rows;

  async function suggest(row: SeoCheckRow) {
    setBusyId(row.id);
    setRowErrors(({ [row.id]: _gone, ...rest }) => rest);
    try {
      let next: Suggestion;
      if (row.kind === "page") {
        const page = pages.find((item) => item.id === row.id)!;
        const res = await websitesApi.generatePageSeo(website.id, page.id, {
          pageName: page.name,
          pageSlug: page.slug,
          currentTitle: page.seoTitle,
          currentDescription: page.seoDescription,
        });
        next = { seoTitle: res.seoTitle, seoDescription: res.seoDescription, keywords: res.keywords ?? [] };
      } else {
        const product = products.find((item) => item.id === row.id)!;
        const price = product.variants[0]?.pricePaise;
        const res = await productSeoApi.suggest(website.id, {
          name: product.name,
          description: product.description ?? "",
          categoryName: product.categoryName,
          price: price && !pricesHidden(product.priceMode, website.shopPriceRequest) ? formatPaise(price) : "",
          currentTitle: product.seoTitle,
          currentDescription: product.seoDescription,
          keywords: product.seoKeywords,
        });
        next = { seoTitle: res.seoTitle, seoDescription: res.seoDescription, keywords: res.keywords };
      }
      setSuggestions((current) => ({ ...current, [row.id]: next }));
    } catch (error) {
      setRowErrors((current) => ({ ...current, [row.id]: errorMessage(error) }));
    } finally {
      setBusyId(null);
    }
  }

  async function apply(row: SeoCheckRow) {
    const suggestion = suggestions[row.id];
    if (!suggestion) return;
    const patch = { seoTitle: suggestion.seoTitle, seoDescription: suggestion.seoDescription, seoKeywords: suggestion.keywords };
    if (row.kind === "page") {
      onApplyPage(row.id, patch);
    } else {
      setBusyId(row.id);
      try {
        const saved = await productSeoApi.save(website.id, row.id, patch);
        setProducts((list) => list.map((product) => (product.id === row.id ? { ...product, ...saved } : product)));
      } catch (error) {
        setRowErrors((current) => ({ ...current, [row.id]: errorMessage(error) }));
        return;
      } finally {
        setBusyId(null);
      }
    }
    discard(row.id);
  }

  function discard(id: string) {
    setSuggestions(({ [id]: _gone, ...rest }) => rest);
  }

  return (
    <>
      <Button size="sm" variant="secondary" fullWidth onPress={() => setOpen(true)}>
        <SearchCheck className="size-4" aria-hidden />
        Check whole site
      </Button>

      <CommonModal
        isOpen={open}
        onClose={() => setOpen(false)}
        size="lg"
        title="Whole-site SEO check"
        subtitle={
          loading
            ? "Loading products…"
            : problems === 0
              ? `All ${rows.length} pages and products look good.`
              : `${problems} of ${rows.length} pages and products need attention.`
        }
        subtitleClassName="whitespace-normal"
        primaryAction={{ label: "Done", onPress: () => setOpen(false) }}
      >
        <div className="space-y-3">
          <label className="flex items-center gap-2 text-sm text-ink-body">
            <input type="checkbox" checked={onlyProblems} onChange={(event) => setOnlyProblems(event.target.checked)} />
            Show only the ones that need attention
          </label>
          {loadError && <p className="text-sm text-red-600">Products couldn't be loaded: {loadError}</p>}
          <p className="text-xs text-ink-muted">
            Page fixes go into the editor and are saved with your other changes; publish to put them live. Product fixes are saved at once.
          </p>

          {shown.length === 0 && !loading && (
            <p className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-3 text-sm text-emerald-800">
              <CheckCircle2 className="size-4" aria-hidden /> Nothing to fix.
            </p>
          )}

          <ul className="divide-y divide-line rounded-xl border border-line">
            {shown.map((row) => {
              const suggestion = suggestions[row.id];
              return (
                <li key={`${row.kind}-${row.id}`} className="space-y-2 px-3 py-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink">
                        <span className="mr-2 rounded bg-surface-muted px-1.5 py-0.5 text-[11px] uppercase tracking-wide text-ink-muted">
                          {row.kind}
                        </span>
                        {row.name}
                      </p>
                      <p className="truncate text-xs text-ink-muted">{row.title || row.path}</p>
                    </div>
                    {row.issues.length > 0 && !suggestion && (
                      <Button size="sm" variant="secondary" onPress={() => void suggest(row)} isPending={busyId === row.id}>
                        <Sparkles className="size-4" aria-hidden />
                        Fix with AI
                      </Button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {row.issues.length === 0 ? (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs text-emerald-700">Good</span>
                    ) : (
                      row.issues.map((issue) => (
                        <span key={issue.code} className="rounded-full bg-amber-50 px-2 py-0.5 text-xs text-amber-800">
                          {issue.text}
                        </span>
                      ))
                    )}
                  </div>
                  {rowErrors[row.id] && <p className="text-xs text-red-600">{rowErrors[row.id]}</p>}
                  {suggestion && (
                    <div className="space-y-1.5 rounded-lg border border-brand/30 bg-brand-soft/40 p-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Suggestion</p>
                      <p className="text-sm font-medium text-ink">{suggestion.seoTitle}</p>
                      <p className="text-sm text-ink-body">{suggestion.seoDescription}</p>
                      {suggestion.keywords.length > 0 && <p className="text-xs text-ink-muted">Keywords: {suggestion.keywords.join(", ")}</p>}
                      <div className="flex gap-2 pt-1">
                        <Button size="sm" onPress={() => void apply(row)} isPending={busyId === row.id}>
                          Apply
                        </Button>
                        <Button size="sm" variant="ghost" onPress={() => discard(row.id)}>
                          Discard
                        </Button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </CommonModal>
    </>
  );
}
