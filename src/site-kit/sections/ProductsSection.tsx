import { useMemo, useState, type ReactNode } from "react";
import { parseRichText, SectionShell, SiteLink } from "../primitives.tsx";
import ShopCartActions from "../ShopCartActions.tsx";
import { formatInr, listingSelection, productHref, shopListings, SHOP_LIST_SCRIPT, useShopCatalog } from "../shop-catalog.tsx";
import { accountPanelHref, SHOP_CART_SCRIPT, SHOP_TRACK_SCRIPT, siteHref } from "../shop-auth.ts";
import { useStaticRender } from "../render-mode.tsx";
import { previewSampleProducts } from "../preview-products.tsx";
import type { ProductsData, SectionOf, ShopCatalogProduct } from "../types.ts";
import { PRICE_ON_REQUEST, shownPrice } from "../product-ask.ts";
import { chipsInGroup, ProductRow, rowDesign } from "./product-rows.tsx";
import ProductBookingList from "./ProductBookingList.tsx";

type SortMode = "featured" | "price-low" | "price-high" | "name";

/** Named categories kept visible before the rest sit behind More. */
const CATEGORY_PREVIEW = 5;
const PAGE_SIZES = [8, 12, 24, 48];
const DEFAULT_PAGE_SIZE = 12;

type ShopListState = {
  search: string;
  category: string;
  sort: SortMode;
  page: number;
  pageSize: number;
  total: number;
  categories: string[];
};

function listHref(list: ShopListState, patch: Partial<Pick<ShopListState, "search" | "category" | "sort" | "page" | "pageSize">>): string {
  const next = { ...list, ...patch };
  const params = new URLSearchParams();
  if (next.search) params.set("q", next.search);
  if (next.category && next.category !== "All") params.set("cat", next.category);
  if (next.sort !== "featured") params.set("sort", next.sort);
  if (next.page > 1) params.set("page", String(next.page));
  if (next.pageSize !== DEFAULT_PAGE_SIZE) params.set("per", String(next.pageSize));
  const text = params.toString();
  return text ? `?${text}` : "?";
}

function pageNumbers(page: number, pages: number): number[] {
  const width = 7;
  const start = Math.max(1, Math.min(page - 3, pages - width + 1));
  const end = Math.min(pages, start + width - 1);
  const from = Math.max(1, end - width + 1);
  return Array.from({ length: end - from + 1 }, (_, index) => from + index);
}

const SAMPLES: ShopCatalogProduct[] = [
  {
    id: "sample-1",
    name: "Everyday tee",
    slug: "everyday-tee",
    description: "Soft cotton tee.",
    categoryName: "Tops",
    images: [],
    variants: [
      { id: "s1", name: "S / Black", pricePaise: 89900, quantity: 12, images: [], options: [{ name: "Size", value: "S" }, { name: "Colour", value: "Black" }] },
      { id: "s2", name: "M / Black", pricePaise: 89900, quantity: 8, images: [], options: [{ name: "Size", value: "M" }, { name: "Colour", value: "Black" }] },
    ],
  },
  {
    id: "sample-2",
    name: "Canvas tote",
    slug: "canvas-tote",
    description: "A roomy everyday bag.",
    categoryName: "Bags",
    images: [],
    variants: [{ id: "s3", name: "Natural", pricePaise: 129900, quantity: 4, images: [], options: [] }],
  },
  {
    id: "sample-3",
    name: "Ceramic mug",
    slug: "ceramic-mug",
    description: "Stoneware mug.",
    categoryName: "Home",
    images: [],
    variants: [{ id: "s4", name: "White", pricePaise: 64900, quantity: 20, images: [], options: [] }],
  },
];

/** Extra preview cards so a 4-column featured strip doesn't look half empty before the shop has products. */
const FEATURED_SAMPLES: ShopCatalogProduct[] = [
  ...SAMPLES,
  ...["Linen scarf", "Woven basket", "Cotton throw", "Scented candle", "Silk pouch"].map((name, index) => ({
    id: `sample-extra-${index}`,
    name,
    slug: name.toLowerCase().replace(/\s+/g, "-"),
    description: null,
    categoryName: "Sample",
    images: [],
    variants: [{ id: `sx${index}`, name: "Default", pricePaise: 99900 + index * 15000, quantity: 5, images: [], options: [] }],
  })),
];

function featuredLimit(value: number | undefined): number {
  return value === 4 || value === 12 ? value : 8;
}

function haystack(product: ShopCatalogProduct, label: string): string {
  return [product.name, label, product.categoryName, product.description ?? "", ...product.variants.map((variant) => variant.name)].join(" ").toLowerCase();
}

function listingImage(product: ShopCatalogProduct, variants: ShopCatalogProduct["variants"]): { url: string; alt: string } | null {
  return variants.find((variant) => variant.images[0])?.images[0] ?? product.images[0] ?? null;
}

/** The pre-sale price, struck through before the sale price while an offer discounts the product. */
function wasPrice(variant: ShopCatalogProduct["variants"][number] | undefined) {
  return variant?.listPricePaise && variant.listPricePaise > variant.pricePaise ? (
    <>
      <s className="wb-price-was">{formatInr(variant.listPricePaise)}</s>{" "}
    </>
  ) : null;
}

function listingPrice(listing: { variants: ShopCatalogProduct["variants"] }): number {
  return listing.variants[0]?.pricePaise ?? 0;
}

export default function ProductsSection({ section }: { section: SectionOf<"products"> }) {
  const data = section.data as ProductsData;
  const catalog = useShopCatalog();
  const stat = useStaticRender();
  const live = catalog?.live === true;
  const websiteId = live ? catalog?.websiteId : undefined;
  const authHref = catalog?.authHref || "/login";
  const accountHref = catalog?.accountHref || "/account";
  const allowGuestCheckout = catalog?.allowGuestCheckout === true;
  const loginPromptVariant = data.cartLoginPromptVariant || "soft-card";
  const interactive = !stat && !!websiteId;
  const serverList = live ? catalog?.list : undefined;
  const previewSamples = useMemo(
    () => (data.previewSamples?.length ? previewSampleProducts(data.previewSamples) : null),
    [data.previewSamples],
  );
  const products = live ? catalog.products : (previewSamples ?? SAMPLES);
  const [query, setQuery] = useState("");
  // Hooks above run for every design; the booking design draws itself (ProductBookingList) from here on.
  const booking = data.design === "booking";
  const [category, setCategory] = useState("All");
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [sort, setSort] = useState<SortMode>("featured");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const listings = useMemo(() => products.flatMap((product) => shopListings(product)), [products]);
  const rows = rowDesign(data.design);
  const categories = useMemo(() => {
    const all = serverList ? ["All", ...serverList.categories] : ["All", ...new Set(products.map((product) => product.categoryName).filter(Boolean))];
    // Row designs limited to a shelf group show only that group's category chips (the page lists only that group).
    return rows ? chipsInGroup(all, data.categoryGroup, serverList?.categoryInfo) : all;
  }, [products, serverList, rows, data.categoryGroup]);
  const extraCategoryCount = Math.max(0, categories.length - 1 - CATEGORY_PREVIEW);
  const visible = useMemo(() => {
    if (serverList) return listings;
    const needle = query.trim().toLowerCase();
    const filtered = listings.filter((listing) => {
      if (category !== "All" && listing.product.categoryName !== category) return false;
      return !needle || haystack(listing.product, listing.label).includes(needle);
    });
    if (sort === "price-low") return [...filtered].sort((a, b) => (a.variants[0]?.pricePaise ?? 0) - (b.variants[0]?.pricePaise ?? 0));
    if (sort === "price-high") return [...filtered].sort((a, b) => (b.variants[0]?.pricePaise ?? 0) - (a.variants[0]?.pricePaise ?? 0));
    if (sort === "name") return [...filtered].sort((a, b) => a.product.name.localeCompare(b.product.name));
    return filtered;
  }, [listings, query, category, sort, serverList]);
  const total = serverList ? serverList.total : visible.length;
  const currentSize = serverList ? serverList.pageSize : pageSize;
  const pageCount = Math.max(1, Math.ceil(total / currentSize));
  const currentPage = serverList ? serverList.page : Math.min(page, pageCount);
  const pageListings = serverList ? listings : visible.slice((currentPage - 1) * currentSize, currentPage * currentSize);
  const activeCategory = serverList ? serverList.category : category;
  const activeSort = serverList ? serverList.sort : sort;
  const from = total === 0 ? 0 : (currentPage - 1) * currentSize + 1;
  const to = total === 0 ? 0 : Math.min(total, from + pageListings.length - 1);

  // Site-root path (no /live prefix). Live preview rewrites href=; cart script siteHref()s data-*.
  const cartAccountPath = accountPanelHref(accountHref, "cart");
  const cartPageHref = siteHref(cartAccountPath);
  const cartIcon = data.showCartIcon === false ? null : (
    <a
      className="wb-shop-cart-link"
      href={cartPageHref}
      data-wb-shop-cart-link=""
      data-wb-shop-cart-account={cartAccountPath}
      aria-label="Cart"
      hidden={stat ? true : !interactive}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="9" cy="20" r="1.4" />
        <circle cx="17" cy="20" r="1.4" />
        <path d="M3 4h2l2.2 11h10.3l1.8-7H7.2" />
      </svg>
      <span className="wb-shop-cart-badge" data-wb-shop-cart-count="" hidden>
        0
      </span>
    </a>
  );
  const heading = (
    <div className="wb-shop-head">
      <div className="wb-shop-head-top">
        <div className="wb-shop-head-copy">
          {data.eyebrow && <span className="wb-shop-eyebrow">{parseRichText(data.eyebrow)}</span>}
          <div className="wb-shop-head-titles">
            {data.title && <h2 className="wb-shop-title">{parseRichText(data.title)}</h2>}
            {data.subtitle && <p className="wb-shop-subtitle">{parseRichText(data.subtitle)}</p>}
          </div>
        </div>
        {cartIcon}
      </div>
    </div>
  );

  const hasCatalog = serverList ? serverList.categories.length > 0 || serverList.total > 0 || serverList.search !== "" : products.length > 0;
  const toolBody = (
    <>
      {data.showSearch !== false && (
        <label className="wb-shop-search-wrap">
          <span className="wb-shop-tool-label">Search</span>
          <span className="wb-shop-search-row">
            <input
              className="wb-shop-search"
              type="search"
              name={serverList ? "q" : undefined}
              placeholder="Search products"
              aria-label="Search products"
              data-wb-shop-search=""
              defaultValue={serverList ? serverList.search : undefined}
              value={serverList ? undefined : query}
              onChange={serverList ? undefined : (event) => { setQuery(event.target.value); setPage(1); }}
            />
            {serverList && <button className="wb-shop-search-go" type="submit">Search</button>}
          </span>
        </label>
      )}
      {data.showCategoryFilter !== false && categories.length > 1 && (
        <div className="wb-shop-filter-group">
          <span className="wb-shop-tool-label">Categories</span>
          <div className={`wb-shop-filters${!serverList && categoriesOpen ? " is-expanded" : ""}`} role="tablist" aria-label="Product categories">
            {categories.map((name, index) => {
              const active = activeCategory === name;
              const className = `wb-shop-filter${active ? " is-active" : ""}${index > CATEGORY_PREVIEW ? " is-extra" : ""}`;
              return serverList ? (
                <a
                  key={name}
                  className={className}
                  href={listHref(serverList, { category: name, page: 1 })}
                  aria-current={active ? "true" : undefined}
                  data-wb-shop-filter={name}
                >
                  {name}
                </a>
              ) : (
                <button
                  key={name}
                  type="button"
                  className={className}
                  aria-pressed={active}
                  data-wb-shop-filter={name}
                  onClick={() => { setCategory(name); setPage(1); }}
                >
                  {name}
                </button>
              );
            })}
            {extraCategoryCount > 0 && (
              <button
                type="button"
                className="wb-shop-more"
                data-wb-shop-more=""
                data-more={`More (${extraCategoryCount})`}
                data-less="Less"
                aria-expanded={serverList ? undefined : categoriesOpen}
                onClick={serverList ? undefined : () => setCategoriesOpen((open) => !open)}
              >
                {serverList || !categoriesOpen ? `More (${extraCategoryCount})` : "Less"}
              </button>
            )}
          </div>
        </div>
      )}
      {data.showSort !== false && (
        <label className="wb-shop-sort-wrap">
          <span className="wb-shop-tool-label">Sort by</span>
          <select
            className="wb-shop-sort"
            aria-label="Sort products"
            name={serverList ? "sort" : undefined}
            data-wb-shop-sort=""
            defaultValue={serverList ? serverList.sort : undefined}
            value={serverList ? undefined : activeSort}
            onChange={serverList ? undefined : (event) => { setSort(event.target.value as SortMode); setPage(1); }}
          >
            <option value="featured">Featured</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </label>
      )}
    </>
  );
  const tools = !hasCatalog ? null : serverList ? (
    <form className="wb-shop-tools" method="get" action="" data-wb-shop-form="">
      {toolBody}
      <input type="hidden" name="page" value="1" />
      <input type="hidden" name="cat" value={serverList.category === "All" ? "" : serverList.category} />
    </form>
  ) : (
    <div className="wb-shop-tools">{toolBody}</div>
  );

  const fresh = data.cardStyle === "fresh";

  if (booking) return <ProductBookingList section={section} products={products} live={live} />;

  if (data.design === "aisle") {
    // A supermarket aisle: category groups down the side, one block per category with its note and cards.
    const info =
      serverList?.categoryInfo ??
      [...new Set(products.map((product) => product.categoryName).filter(Boolean))].map((name) => ({ name, group: null, note: null }));
    const activeGroup = serverList?.group ?? "";
    const activeCategory = serverList && serverList.category !== "All" ? serverList.category : "";
    const searchText = serverList?.search ?? "";
    const shelves: { name: string; items: typeof info }[] = [];
    for (const item of info) {
      const name = item.group?.trim() || "";
      let shelf = shelves.find((entry) => entry.name.toLowerCase() === name.toLowerCase());
      if (!shelf) {
        shelf = { name, items: [] };
        shelves.push(shelf);
      }
      shelf.items.push(item);
    }
    shelves.sort((a, b) => (a.name ? 0 : 1) - (b.name ? 0 : 1));
    const blocks = info
      .map((item) => ({
        ...item,
        listings: listings.filter((listing) => listing.product.categoryName.trim().toLowerCase() === item.name.trim().toLowerCase()),
      }))
      .filter((block) => block.listings.length > 0);
    const heading = activeCategory || activeGroup || (searchText ? `Results for “${searchText}”` : data.title);
    const aisleCart = (listing: (typeof listings)[number], href: string) => {
      const variant = listing.variants.find((item) => item.quantity > 0) ?? listing.variants[0];
      return listing.variants.length > 1 ? (
        <a className="wb-shop-fresh-add" href={href}>Choose</a>
      ) : (
        <ShopCartActions
          variantId={variant?.id}
          websiteId={websiteId}
          authHref={authHref}
          accountHref={accountHref}
          allowGuestCheckout={allowGuestCheckout}
          outOfStock={!variant || variant.quantity <= 0}
          hideStockCount={listing.product.hideStockCount}
          stockMax={variant?.quantity ?? 0}
          interactive={interactive}
          compact
          loginPromptVariant={loginPromptVariant}
          product={listing.product}
          optionName={variant?.name}
          cartLabel="Add"
          showBuy={false}
        />
      );
    };
    const hrefFor = (params: Record<string, string>) => `?${new URLSearchParams(params).toString()}`;
    // Pages keep the current group / category / search.
    const aislePage = serverList?.page ?? 1;
    const aislePages = serverList ? Math.max(1, Math.ceil(serverList.total / Math.max(1, serverList.pageSize))) : 1;
    const activeDiet = serverList?.diet ?? "";
    const baseParams = () => {
      const params: Record<string, string> = {};
      if (activeGroup) params.group = activeGroup;
      if (activeCategory) params.cat = activeCategory;
      if (searchText) params.q = searchText;
      return params;
    };
    const pageHref = (number: number) => {
      const params = baseParams();
      if (activeDiet) params.diet = activeDiet;
      if (number > 1) params.page = String(number);
      return hrefFor(params);
    };
    // Veg / Non-veg filter: both ticked = no filter; unticking one shows only the other.
    const dietHref = (toggle: "veg" | "nonveg") => {
      const params = baseParams();
      const showVeg = activeDiet !== "nonveg";
      const showNonVeg = activeDiet !== "veg";
      const nextVeg = toggle === "veg" ? !showVeg : showVeg;
      const nextNonVeg = toggle === "nonveg" ? !showNonVeg : showNonVeg;
      if (nextVeg && !nextNonVeg) params.diet = "veg";
      else if (nextNonVeg && !nextVeg) params.diet = "nonveg";
      return hrefFor(params);
    };
    return (
      <SectionShell sectionId={section.id} settings={section.settings} className="wb-shop-list-section wb-shop-aisle-section">
        <div
          className="wb-shop wb-shop-aisle is-fresh"
          data-wb-shop=""
          data-wb-shop-website={websiteId || undefined}
          data-wb-shop-auth-href={authHref}
          data-wb-shop-account-href={accountHref}
          data-wb-shop-guest={allowGuestCheckout ? "1" : undefined}
          data-wb-cart-login-variant={loginPromptVariant}
        >
          <nav className="wb-shop-aisle-crumbs" aria-label="Breadcrumb">
            <a href={siteHref("/")}>Home</a>
            <span aria-hidden="true">/</span>
            {activeCategory || activeGroup || searchText ? (
              <a href="?">{data.title || "Shop"}</a>
            ) : (
              <span>{data.title || "Shop"}</span>
            )}
            {(activeCategory || activeGroup) && (
              <>
                <span aria-hidden="true">/</span>
                <span>{activeCategory || activeGroup}</span>
              </>
            )}
          </nav>
          <h2 className="wb-shop-aisle-title">{parseRichText(heading)}</h2>
          {data.subtitle && !activeCategory && !activeGroup && <p className="wb-shop-subtitle">{parseRichText(data.subtitle)}</p>}
          <div className="wb-shop-aisle-body">
            {/* Phone: once a category or group is open, the list is hidden and only the Veg / Non-veg filter stays. */}
            <aside
              className={`wb-shop-aisle-menu${activeCategory || activeGroup ? " is-filtered" : ""}${serverList?.hasDiet || activeDiet ? "" : " no-diet"}`}
              aria-label="Categories"
            >
              {shelves.map((shelf) => (
                <div key={shelf.name || "more"} className="wb-shop-aisle-shelf">
                  {shelf.name ? (
                    <a
                      className={`wb-shop-aisle-group${activeGroup.toLowerCase() === shelf.name.toLowerCase() && !activeCategory ? " is-active" : ""}`}
                      href={hrefFor({ group: shelf.name })}
                    >
                      {shelf.name}
                    </a>
                  ) : shelves.length > 1 ? (
                    <span className="wb-shop-aisle-group">More</span>
                  ) : null}
                  {shelf.items.map((item) => (
                    <a
                      key={item.name}
                      className={`wb-shop-aisle-link${activeCategory.toLowerCase() === item.name.toLowerCase() ? " is-active" : ""}`}
                      href={hrefFor({ cat: item.name })}
                    >
                      {item.name}
                    </a>
                  ))}
                </div>
              ))}
              {(serverList?.hasDiet || activeDiet) && (
                <div className="wb-shop-aisle-diet">
                  <span className="wb-shop-aisle-group">Diet</span>
                  {(["veg", "nonveg"] as const).map((diet) => {
                    const on = activeDiet === "" || activeDiet === diet;
                    return (
                      <a key={diet} className={`wb-shop-aisle-check${on ? " is-on" : ""}`} href={dietHref(diet)} aria-pressed={on}>
                        <span className="wb-shop-aisle-box" aria-hidden="true" />
                        <span className={`wb-diet-mark is-${diet}`} aria-hidden="true" />
                        {diet === "veg" ? "Veg" : "Non-veg"}
                      </a>
                    );
                  })}
                </div>
              )}
            </aside>
            <div className="wb-shop-aisle-main">
              {blocks.length === 0 ? (
                <p className="wb-shop-empty">{searchText ? "No products match that search." : data.emptyMessage || "No products yet."}</p>
              ) : (
                blocks.map((block) => (
                  <section key={block.name} className="wb-shop-aisle-block" aria-label={block.name}>
                    <div className="wb-shop-aisle-block-head">
                      <h3>{block.name}</h3>
                      {block.note && (
                        <span className="wb-shop-aisle-badge">
                          {block.note}
                          {/* Saved text is trimmed, so the space before the suffix is added here. */}
                          {data.noteSuffix?.trim() ? ` ${data.noteSuffix.trim()}` : ""}
                        </span>
                      )}
                    </div>
                    <div className="wb-shop-featured-grid wb-shop-aisle-grid">
                      {block.listings.map((listing) => {
                        const href = productHref(data.detailBase, listing.product.slug, listingSelection(listing));
                        return (
                          <FreshCard
                            key={listing.key}
                            listing={listing}
                            href={href}
                            image={listingImage(listing.product, listing.variants)}
                            cart={aisleCart(listing, href)}
                          />
                        );
                      })}
                    </div>
                  </section>
                ))
              )}
              {aislePages > 1 && (
                <nav className="wb-shop-aisle-pager" aria-label="Product pages">
                  <span className="wb-shop-result-count">
                    Page {aislePage} of {aislePages} · {serverList?.total ?? 0} products
                  </span>
                  <div className="wb-shop-pages">
                    <a className="wb-shop-page" href={aislePage > 1 ? pageHref(aislePage - 1) : undefined} aria-disabled={aislePage <= 1 || undefined}>
                      Previous
                    </a>
                    {pageNumbers(aislePage, aislePages).map((number) => (
                      <a
                        key={number}
                        className={`wb-shop-page${number === aislePage ? " is-active" : ""}`}
                        href={pageHref(number)}
                        aria-current={number === aislePage ? "page" : undefined}
                      >
                        {number}
                      </a>
                    ))}
                    <a className="wb-shop-page" href={aislePage < aislePages ? pageHref(aislePage + 1) : undefined} aria-disabled={aislePage >= aislePages || undefined}>
                      Next
                    </a>
                  </div>
                </nav>
              )}
            </div>
          </div>
          {!live && !stat && <p className="wb-shop-note">Sample products. The published page lists this website’s shop.</p>}
          {stat && websiteId && <script dangerouslySetInnerHTML={{ __html: SHOP_CART_SCRIPT }} />}
          {stat && websiteId && <script dangerouslySetInnerHTML={{ __html: SHOP_TRACK_SCRIPT }} />}
        </div>
      </SectionShell>
    );
  }
  if (data.design === "featured-grid") {
    // Homepage strip: heading row with a view-all link, then the first few products. No search, filters or pager.
    // Hand-picked cards keep their order; picks whose product was deleted or unlisted are skipped.
    const picks = live ? (data.picks ?? []).filter((pick) => pick.productId) : [];
    const pool = live ? [...(catalog?.picked ?? []), ...products] : [];
    const pickedCards = picks.flatMap((pick) => {
      const product = pool.find((candidate) => candidate.id === pick.productId);
      const listing = product ? shopListings(product)[0] : undefined;
      return listing ? [{ listing, badge: pick.badge }] : [];
    });
    const badgeCount = Math.max(0, data.badgeCount ?? 0);
    const wantedCategories = (data.categories ?? []).map((name) => name.trim().toLowerCase()).filter(Boolean);
    const onlyCategories = wantedCategories.length > 0 ? new Set(wantedCategories) : null;
    // A shelf group (Shop → Category) wins once the shop has grouped its categories; until then the names above apply.
    const wantedGroup = (data.categoryGroup ?? "").trim().toLowerCase();
    const shopUsesGroups =
      live && [...(catalog?.picked ?? []), ...products].some((product) => product.categoryGroup);
    // Strips limited to a group or categories also read the products the page loaded for them (catalog.picked).
    const rowLimited = Boolean(wantedGroup || onlyCategories);
    const rowSource = (() => {
      if (!live || !rowLimited) return listings;
      const seen = new Set<string>();
      return [...(catalog?.picked ?? []), ...products]
        .filter((product) => (seen.has(product.id) ? false : (seen.add(product.id), true)))
        .flatMap((product) => shopListings(product));
    })();
    const inRow = (listing: (typeof listings)[number]) =>
      wantedGroup && shopUsesGroups
        ? (listing.product.categoryGroup ?? "").trim().toLowerCase() === wantedGroup
        : !onlyCategories || onlyCategories.has(listing.product.categoryName.trim().toLowerCase());
    const featured =
      picks.length > 0
        ? pickedCards
        : (live ? rowSource : (previewSamples ?? FEATURED_SAMPLES).flatMap((product) => shopListings(product)))
            // The generic samples ignore the row filter; a template's own preview cards follow it like real products.
            .filter((listing) => (!live && !previewSamples) || inRow(listing))
            .slice(0, featuredLimit(data.limit))
            .map((listing, index) => ({ listing, badge: index < badgeCount ? data.badgeLabel : undefined }));
    const single = data.cardButton === "single";
    const columns = data.layout === "grid-3" ? 3 : data.layout === "grid-2" ? 2 : 4;
    return (
      <SectionShell sectionId={section.id} settings={section.settings} className="wb-shop-list-section wb-shop-featured-section">
        <div
          className={`wb-shop wb-shop-featured${single ? " is-single-button" : ""}${fresh ? " is-fresh" : ""}`}
          data-wb-shop=""
          data-wb-shop-website={websiteId || undefined}
          data-wb-shop-auth-href={authHref}
          data-wb-shop-account-href={accountHref}
          data-wb-shop-guest={allowGuestCheckout ? "1" : undefined}
          data-wb-cart-login-variant={loginPromptVariant}
        >
          <div className="wb-shop-featured-head">
            <div>
              {data.eyebrow && <span className="wb-shop-eyebrow">{parseRichText(data.eyebrow)}</span>}
              {data.title && <h2 className="wb-shop-title">{parseRichText(data.title)}</h2>}
              {data.subtitle && <p className="wb-shop-subtitle">{parseRichText(data.subtitle)}</p>}
            </div>
            {data.viewAllLink?.label && (
              <SiteLink link={data.viewAllLink} className="wb-shop-featured-all">
                {data.viewAllLink.label}
                {!fresh && <> &rarr;</>}
              </SiteLink>
            )}
          </div>
          {featured.length === 0 ? (
            <p className="wb-shop-empty">{data.emptyMessage || "No products yet."}</p>
          ) : (
            <div className="wb-shop-featured-grid" data-columns={columns}>
              {featured.map(({ listing, badge }, index) => {
                const image = listingImage(listing.product, listing.variants);
                const href = productHref(data.detailBase, listing.product.slug, listingSelection(listing));
                const variant = listing.variants.find((item) => item.quantity > 0) ?? listing.variants[0];
                if (fresh) {
                  return (
                    <FreshCard
                      key={listing.key}
                      listing={listing}
                      href={href}
                      image={image}
                      badge={badge}
                      cart={
                        listing.variants.length > 1 ? (
                          <a className="wb-shop-fresh-add" href={href}>Choose</a>
                        ) : (
                          <ShopCartActions
                            variantId={variant?.id}
                            websiteId={websiteId}
                            authHref={authHref}
                            accountHref={accountHref}
                            allowGuestCheckout={allowGuestCheckout}
                            outOfStock={!variant || variant.quantity <= 0}
                            hideStockCount={listing.product.hideStockCount}
                            stockMax={variant?.quantity ?? 0}
                            interactive={interactive}
                            compact
                            loginPromptVariant={loginPromptVariant}
                            product={listing.product}
                            optionName={variant?.name}
                            cartLabel="Add"
                            showBuy={false}
                          />
                        )
                      }
                    />
                  );
                }
                return (
                  <article key={listing.key} className="wb-shop-featured-card" data-wb-product="">
                    <a className="wb-shop-featured-link" href={href}>
                      <div className={`wb-shop-featured-media${image ? "" : " is-empty"}`} data-tint={index % 4}>
                        {image && <img src={image.url} alt={image.alt || listing.product.name} loading="lazy" />}
                        {badge && <span className="wb-shop-featured-badge">{badge}</span>}
                      </div>
                      <h3 className="wb-shop-name">{listing.product.name}</h3>
                      <span className="wb-shop-price">{wasPrice(listing.variants[0])}{listing.variants[0] ? shownPrice(listing.product, listingPrice(listing)) : ""}</span>
                    </a>
                    {single && listing.variants.length > 1 ? (
                      <a className="wb-shop-featured-choose" href={href}>
                        Choose options
                      </a>
                    ) : (
                      <ShopCartActions
                        variantId={variant?.id}
                        websiteId={websiteId}
                        authHref={authHref}
                        accountHref={accountHref}
                        allowGuestCheckout={allowGuestCheckout}
                        outOfStock={!variant || variant.quantity <= 0}
                        hideStockCount={listing.product.hideStockCount}
                        stockMax={variant?.quantity ?? 0}
                        interactive={interactive}
                        compact
                        loginPromptVariant={loginPromptVariant}
                        product={listing.product}
                        optionName={variant?.name}
                        cartLabel={single ? "Add to cart" : "Cart"}
                        showBuy={!single}
                      />
                    )}
                  </article>
                );
              })}
            </div>
          )}
          {!live && !stat && <p className="wb-shop-note">Sample products. The published page lists this website’s shop.</p>}
          {stat && websiteId && <script dangerouslySetInnerHTML={{ __html: SHOP_CART_SCRIPT }} />}
          {stat && websiteId && <script dangerouslySetInnerHTML={{ __html: SHOP_TRACK_SCRIPT }} />}
        </div>
      </SectionShell>
    );
  }

  const pageLinks = pageNumbers(currentPage, pageCount);
  const grid = !hasCatalog ? (
    <p className="wb-shop-empty">{data.emptyMessage || "No products yet."}</p>
  ) : (
      <div className="wb-shop-results">
        {pageListings.length === 0 ? (
          <p className="wb-shop-empty">No products match that search.</p>
        ) : (
        <div className={`wb-shop-grid${data.layout === "grid-2" ? " is-2" : ""}`}>
          {pageListings.map((listing, index) => {
            const image = listingImage(listing.product, listing.variants);
            const href = productHref(data.detailBase, listing.product.slug, listingSelection(listing));
            const price = listingPrice(listing);
            const variant = listing.variants.find((item) => item.quantity > 0) ?? listing.variants[0];
            const wish = variant?.id ? (
              <button
                type="button"
                className="wb-shop-btn is-wishlist is-overlay"
                data-wb-wishlist-toggle=""
                data-wb-variant-id={variant.id}
                data-wb-product-id={listing.product.id}
                data-wb-product-name={listing.product.name}
                data-wb-product-slug={listing.product.slug}
                data-wb-variant-name={variant.name || ""}
                data-wb-category-name={listing.product.categoryName || ""}
                data-wb-price-paise={String(variant.pricePaise ?? price)}
                data-wb-image-url={image?.url || ""}
                aria-label="Add to wishlist"
              >
                <span className="wb-wish-heart" aria-hidden="true">♡</span>
              </button>
            ) : null;
            const media = (
              <div className="wb-shop-media">
                {image ? <img src={image.url} alt={image.alt || listing.product.name} /> : <span className="wb-shop-fallback">{listing.product.name.slice(0, 1)}</span>}
              </div>
            );
            const cart = (
              <ShopCartActions
                variantId={variant?.id}
                websiteId={websiteId}
                authHref={authHref}
                accountHref={accountHref}
                allowGuestCheckout={allowGuestCheckout}
                outOfStock={!variant || variant.quantity <= 0}
                hideStockCount={listing.product.hideStockCount}
                stockMax={variant?.quantity ?? 0}
                interactive={interactive}
                compact
                loginPromptVariant={loginPromptVariant}
                product={listing.product}
                optionName={variant?.name}
              />
            );
            const attrs = {
              "data-wb-product": "",
              "data-category": listing.product.categoryName,
              "data-search": haystack(listing.product, listing.label),
              "data-name": listing.product.name,
              "data-price": price,
              "data-order": index,
            };

            if (rows) {
              return (
                <ProductRow
                  key={listing.key}
                  design={rows}
                  name={listing.product.name}
                  description={listing.product.description}
                  label={listing.label}
                  href={href}
                  image={image}
                  price={<>{wasPrice(listing.variants[0])}{listing.variants[0] ? shownPrice(listing.product, price) : ""}</>}
                  cart={cart}
                  attrs={attrs}
                  placeholder={!live}
                />
              );
            }

            if (fresh) {
              return (
                <FreshCard
                  key={listing.key}
                  listing={listing}
                  href={href}
                  image={image}
                  attrs={attrs}
                  cart={
                    listing.variants.length > 1 ? (
                      <a className="wb-shop-fresh-add" href={href}>Choose</a>
                    ) : (
                      <ShopCartActions
                        variantId={variant?.id}
                        websiteId={websiteId}
                        authHref={authHref}
                        accountHref={accountHref}
                        allowGuestCheckout={allowGuestCheckout}
                        outOfStock={!variant || variant.quantity <= 0}
                        hideStockCount={listing.product.hideStockCount}
                        stockMax={variant?.quantity ?? 0}
                        interactive={interactive}
                        compact
                        loginPromptVariant={loginPromptVariant}
                        product={listing.product}
                        optionName={variant?.name}
                        cartLabel="Add"
                        showBuy={false}
                      />
                    )
                  }
                />
              );
            }

            if (data.design === "editorial") {
              return (
                <article key={listing.key} className="wb-shop-card wb-shop-card-editorial" {...attrs}>
                  {wish}
                  <a className="wb-shop-card-link" href={href}>
                    {media}
                    <div className="wb-shop-body">
                      <h3 className="wb-shop-name">{listing.product.name}</h3>
                      <p className="wb-shop-variant">{listing.label || listing.product.categoryName}</p>
                      <span className="wb-shop-price">{wasPrice(listing.variants[0])}{shownPrice(listing.product, price)}</span>
                    </div>
                  </a>
                  {cart}
                </article>
              );
            }

            if (data.design === "showcase") {
              return (
                <article key={listing.key} className="wb-shop-card wb-shop-card-showcase" {...attrs}>
                  {wish}
                  <a className="wb-shop-card-link" href={href}>
                    {media}
                    <div className="wb-shop-body">
                      <span className={`wb-shop-category${listing.product.categoryName ? "" : " is-empty"}`} aria-hidden={listing.product.categoryName ? undefined : true}>
                        {listing.product.categoryName || "\u00A0"}
                      </span>
                      <h3 className="wb-shop-name">{listing.product.name}</h3>
                      <p className={`wb-shop-variant${listing.label ? "" : " is-empty"}`} aria-hidden={listing.label ? undefined : true}>
                        {listing.label || "\u00A0"}
                      </p>
                      <span className="wb-shop-price">{wasPrice(listing.variants[0])}{shownPrice(listing.product, price)}</span>
                    </div>
                  </a>
                  {cart}
                </article>
              );
            }

            return (
              <article key={listing.key} className="wb-shop-card" {...attrs}>
                {wish}
                <a className="wb-shop-card-link" href={href}>
                  {media}
                  <div className="wb-shop-body">
                    <span className={`wb-shop-category${listing.product.categoryName ? "" : " is-empty"}`} aria-hidden={listing.product.categoryName ? undefined : true}>
                      {listing.product.categoryName || "\u00A0"}
                    </span>
                    <h3 className="wb-shop-name">{listing.product.name}</h3>
                    <p className={`wb-shop-variant${listing.label ? "" : " is-empty"}`} aria-hidden={listing.label ? undefined : true}>
                      {listing.label || "\u00A0"}
                    </p>
                    <span className="wb-shop-price">{wasPrice(listing.variants[0])}{listing.variants[0] ? shownPrice(listing.product, price) : ""}</span>
                  </div>
                </a>
                {cart}
              </article>
            );
          })}
        </div>
        )}
        <nav className="wb-shop-pager" aria-label="Product pages">
          <span className="wb-shop-result-count" data-wb-shop-count="">{total === 0 ? "0 products" : `Showing ${from}–${to} of ${total}`}</span>
          <label className="wb-shop-per-wrap">
            <span className="wb-shop-tool-label">Per page</span>
            <select
              className="wb-shop-per"
              aria-label="Products per page"
              name={serverList ? "per" : undefined}
              data-wb-shop-per=""
              defaultValue={serverList ? String(serverList.pageSize) : undefined}
              value={serverList ? undefined : String(pageSize)}
              onChange={serverList ? undefined : (event) => { setPageSize(Number(event.target.value)); setPage(1); }}
            >
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
          </label>
          {total > 0 && (
            <div className="wb-shop-pages">
              {serverList ? (
                <a className="wb-shop-page" href={currentPage > 1 ? listHref(serverList, { page: currentPage - 1 }) : undefined} aria-disabled={currentPage <= 1 || undefined}>Previous</a>
              ) : (
                <button type="button" className="wb-shop-page" disabled={currentPage <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>Previous</button>
              )}
              {pageLinks.map((number) => serverList ? (
                <a key={number} className={`wb-shop-page${number === currentPage ? " is-active" : ""}`} href={listHref(serverList, { page: number })} aria-current={number === currentPage ? "page" : undefined}>{number}</a>
              ) : (
                <button key={number} type="button" className={`wb-shop-page${number === currentPage ? " is-active" : ""}`} onClick={() => setPage(number)}>{number}</button>
              ))}
              {serverList ? (
                <a className="wb-shop-page" href={currentPage < pageCount ? listHref(serverList, { page: currentPage + 1 }) : undefined} aria-disabled={currentPage >= pageCount || undefined}>Next</a>
              ) : (
                <button type="button" className="wb-shop-page" disabled={currentPage >= pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))}>Next</button>
              )}
            </div>
          )}
        </nav>
      </div>
  );

  return (
    <SectionShell
      sectionId={section.id}
      settings={section.settings}
      fullWidth
      className={["wb-shop-list-section", data.design === "editorial" ? "wb-shop-bleed" : ""].filter(Boolean).join(" ")}
    >
      <div
        className={`wb-shop wb-shop-list is-${data.design || "classic-grid"}${fresh ? " is-fresh" : ""}`}
        data-wb-shop=""
        data-wb-shop-paged={serverList ? "" : undefined}
        data-wb-shop-website={websiteId || undefined}
        data-wb-shop-auth-href={authHref}
        data-wb-shop-account-href={accountHref}
        data-wb-shop-guest={allowGuestCheckout ? "1" : undefined}
        data-wb-cart-login-variant={loginPromptVariant}
      >
        {data.design === "editorial" ? (
          <div className="wb-shop-catalog-shell">
            <aside className="wb-shop-sidebar">{heading}{tools}</aside>
            {grid}
          </div>
        ) : (
          <>{heading}{tools}{grid}</>
        )}
        <p className="wb-shop-empty" data-wb-shop-none="" hidden>No products match that search.</p>
        {!live && !stat && <p className="wb-shop-note">Sample products. The published page lists this website’s shop.</p>}
        {stat && <script dangerouslySetInnerHTML={{ __html: SHOP_LIST_SCRIPT }} />}
        {stat && websiteId && <script dangerouslySetInnerHTML={{ __html: SHOP_CART_SCRIPT }} />}
        {stat && websiteId && <script dangerouslySetInnerHTML={{ __html: SHOP_TRACK_SCRIPT }} />}
      </div>
    </SectionShell>
  );
}

type FreshListing = ReturnType<typeof shopListings>[number];

/** Whole rupees drop the paise ("₹189"), like a grocery shelf label. */
function shelfPrice(paise: number): string {
  return formatInr(paise).replace(/\.00$/, "");
}

/** Grocery-style product card: photo on a soft panel, tag, name, short description, price and an Add button. */
function FreshCard({
  listing,
  href,
  image,
  badge,
  attrs,
  cart,
}: {
  listing: FreshListing;
  href: string;
  image: { url: string; alt?: string } | null | undefined;
  badge?: string;
  attrs?: Record<string, string | number>;
  cart: ReactNode;
}) {
  const tag = listing.label || listing.product.categoryName;
  const description = (listing.product.description ?? "").split("\n")[0]?.trim().slice(0, 90) ?? "";
  return (
    <article className="wb-shop-fresh-card" data-wb-product="" data-wb-product-id={listing.product.id} {...attrs}>
      <a className="wb-shop-fresh-link" href={href}>
        <div className={`wb-shop-fresh-media${image ? "" : " is-empty"}`}>
          {image ? <img src={image.url} alt={image.alt || listing.product.name} loading="lazy" /> : <span>{listing.product.name.slice(0, 1)}</span>}
          {badge && <span className="wb-shop-fresh-badge">{badge}</span>}
        </div>
        <div className="wb-shop-fresh-body">
          {tag && <span className="wb-shop-fresh-tag">{tag}</span>}
          <h3 className="wb-shop-fresh-name">
            {listing.product.diet && (
              <span
                className={`wb-diet-mark is-${listing.product.diet}`}
                role="img"
                aria-label={listing.product.diet === "veg" ? "Veg" : "Non-veg"}
                title={listing.product.diet === "veg" ? "Veg" : "Non-veg"}
              />
            )}
            {listing.product.name}
          </h3>
          {description && <p className="wb-shop-fresh-desc">{description}</p>}
        </div>
      </a>
      <div className="wb-shop-fresh-foot">
        <span className="wb-shop-fresh-price">
          {listing.variants[0]?.listPricePaise && listing.variants[0].listPricePaise > listing.variants[0].pricePaise ? (
            <>
              <s className="wb-price-was">{shelfPrice(listing.variants[0].listPricePaise)}</s>{" "}
            </>
          ) : null}
          {!listing.variants[0] ? "" : listing.product.priceRequest ? PRICE_ON_REQUEST : shelfPrice(listingPrice(listing))}
        </span>
        {cart}
      </div>
    </article>
  );
}
