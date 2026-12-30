import { parseRichText, SectionShell } from "../primitives.tsx";
import { formatInr } from "../shop-catalog.tsx";
import type { ProductsBookingForm, ProductsData, SectionOf, ShopCatalogProduct } from "../types.ts";

/**
 * Product list "booking" design: product rows (photo, name, description, price, Book) beside a booking form
 * (product, name, option such as birth star, date, count, total, Add to cart), like a temple's pooja page.
 * The published page's shop script (shop-design-hooks.ts + shop-booking-script.ts) fills both from the shop:
 * the rows from the chosen shelf group, the category chips, each row's Book button picking that product in the
 * form, more devotees and offerings in one booking, and Add to cart. The editor shows sample rows.
 */
export const BOOKING_FORM_DEFAULTS: Required<ProductsBookingForm> = {
  title: "Book an offering",
  productLabel: "Pooja",
  nameLabel: "Devotee name",
  optionLabel: "Birth star (nakshatram)",
  optionPlaceholder: "Choose star",
  showOption: true,
  dateLabel: "Date",
  showDate: true,
  showPhone: false,
  phoneLabel: "Mobile number",
  countLabel: "Count",
  totalLabel: "Total",
  submitLabel: "Add to cart",
  bookLabel: "Book",
};

const SAMPLES: { name: string; description: string; pricePaise: number; categoryName: string }[] = [
  { name: "Pushpanjali", description: "Flower offering with archana in your name and star.", pricePaise: 3000, categoryName: "Daily offerings" },
  { name: "Neyvilakku", description: "Ghee lamp lit before the sreekovil.", pricePaise: 5000, categoryName: "Daily offerings" },
  { name: "Ganapathi Homam", description: "Morning homam for new beginnings.", pricePaise: 35000, categoryName: "Homams" },
  { name: "Bhagavathi Seva", description: "Evening seva with lamps and kolam for the Devi.", pricePaise: 50000, categoryName: "Special poojas" },
];

type Row = { key: string; name: string; description: string; pricePaise: number; image: string | null; categoryName: string };

function rowsOf(products: ShopCatalogProduct[]): Row[] {
  return products.map((product) => {
    const prices = product.variants.map((variant) => variant.pricePaise);
    const image = product.images[0]?.url ?? product.variants.find((variant) => variant.images[0])?.images[0]?.url ?? null;
    return {
      key: product.id,
      name: product.name,
      description: product.description ?? "",
      pricePaise: prices.length ? Math.min(...prices) : 0,
      image,
      categoryName: product.categoryName,
    };
  });
}

export default function ProductBookingList({
  section,
  products,
  live,
}: {
  section: SectionOf<"products">;
  products: ShopCatalogProduct[];
  live: boolean;
}) {
  const data = section.data as ProductsData;
  const form = { ...BOOKING_FORM_DEFAULTS, ...(data.booking ?? {}) };
  const group = (data.categoryGroup ?? "").trim() || "*";
  const name = `book-${section.id}`;
  const rows: Row[] = live
    ? // Donations are given on the Donate page; the shop script leaves them out of "every product" the same way.
      rowsOf(products.filter((product) => group !== "*" || (product.categoryGroup ?? "").trim().toLowerCase() !== "donations"))
    : SAMPLES.map((sample, index) => ({ ...sample, key: `sample-${index}`, image: null }));
  const categories = [...new Set(rows.map((row) => row.categoryName).filter(Boolean))];

  return (
    <SectionShell sectionId={section.id} settings={section.settings} className="wb-shop-list-section wb-book-section">
      <div className="wb-book">
        {(data.eyebrow || data.title || data.subtitle) && (
          <div className="wb-book-head">
            {data.eyebrow && <span className="wb-shop-eyebrow">{parseRichText(data.eyebrow)}</span>}
            {data.title && <h2 className="wb-shop-title">{parseRichText(data.title)}</h2>}
            {data.subtitle && <p className="wb-shop-subtitle">{parseRichText(data.subtitle)}</p>}
          </div>
        )}
        <div className="wb-book-layout">
          <div className="wb-book-main">
            {data.showCategoryFilter !== false && (
              <div className="wb-book-chips" data-wb-products-chips="" data-wb-products-for={name}>
                <button className="wb-book-chip" type="button" aria-pressed="true">All</button>
                {categories.map((category) => (
                  <button key={category} className="wb-book-chip" type="button" aria-pressed="false">{category}</button>
                ))}
              </div>
            )}
            <div
              className="wb-book-list"
              data-wb-products={name}
              data-wb-products-group={group}
              data-wb-products-book=""
              data-wb-products-detail={data.detailBase || "/product"}
              data-wb-products-limit="60"
            >
              {rows.map((row, index) => (
                <article key={row.key} className="wb-book-item" {...(index === 0 ? { "data-wb-product-card": "" } : {})}>
                  {/* The first row is the design the live page copies for every product: its photo box stays empty
                      (the script puts each product's own photo in); an empty box hides and the row has no photo. */}
                  <div className="wb-book-photo" data-wb-product-image="">
                    {live
                      ? index > 0 && row.image && <img src={row.image} alt="" loading="lazy" />
                      : <span className="wb-book-letter">{row.name.slice(0, 1)}</span>}
                  </div>
                  <div className="wb-book-text">
                    <h3 data-wb-product-name="">{row.name}</h3>
                    <p data-wb-product-desc="">{row.description}</p>
                  </div>
                  <div className="wb-book-side">
                    <span className="wb-book-price" data-wb-product-price="">{formatInr(row.pricePaise)}</span>
                    <button className="wb-book-btn" type="button" data-wb-product-book="">{form.bookLabel}</button>
                  </div>
                </article>
              ))}
            </div>
            <p className="wb-shop-empty" data-wb-products-empty="" hidden>{data.emptyMessage || "No products yet."}</p>
          </div>
          <form className="wb-book-form" data-wb-booking="" data-wb-booking-group={group}>
            {form.title && <h3 className="wb-book-form-title">{parseRichText(form.title)}</h3>}
            <div className="field">
              <label htmlFor={`${name}-product`}>{form.productLabel}</label>
              <select id={`${name}-product`} required data-wb-booking-product="">
                {rows.map((row) => (
                  <option key={row.key}>{`${row.name} — ${formatInr(row.pricePaise)}`}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor={`${name}-name`}>{form.nameLabel}</label>
              <input id={`${name}-name`} required autoComplete="name" data-wb-booking-note={form.nameLabel} />
            </div>
            {form.showOption && (
              <div className="field">
                <label htmlFor={`${name}-option`}>{form.optionLabel}</label>
                <select id={`${name}-option`} data-wb-booking-option="">
                  <option value="">{form.optionPlaceholder}</option>
                </select>
              </div>
            )}
            <div className="wb-book-pair">
              {form.showDate && (
                <div className="field">
                  <label htmlFor={`${name}-date`}>{form.dateLabel}</label>
                  <input id={`${name}-date`} type="date" required data-wb-booking-note={form.dateLabel} />
                </div>
              )}
              <div className="field">
                <label htmlFor={`${name}-qty`}>{form.countLabel}</label>
                <input id={`${name}-qty`} type="number" min={1} max={50} defaultValue={1} required data-wb-booking-qty="" />
              </div>
            </div>
            {form.showPhone && (
              <div className="field">
                <label htmlFor={`${name}-phone`}>{form.phoneLabel}</label>
                <input
                  id={`${name}-phone`}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  minLength={7}
                  maxLength={20}
                  pattern="[+0-9][0-9 \-]{6,19}"
                  data-wb-booking-note={form.phoneLabel}
                />
              </div>
            )}
            <p className="wb-book-total">
              <span>{form.totalLabel}</span>
              <span data-wb-booking-total="">{formatInr(rows[0]?.pricePaise ?? 0)}</span>
            </p>
            <button className="wb-book-submit" type="submit">{form.submitLabel}</button>
          </form>
        </div>
        {!live && <p className="wb-shop-note">Sample offerings. The published page lists this website’s shop.</p>}
      </div>
    </SectionShell>
  );
}

/** Styles for the booking design; colours come from the site theme. */
export const PRODUCT_BOOKING_CSS = `
.wb-book {
  /* The temple pooja design's colours from the site theme: near-white paper cards, warm lines, gold strip on the form. */
  --wb-book-paper: color-mix(in srgb, var(--wb-bg) 40%, #fff);
  --wb-book-line: color-mix(in srgb, var(--wb-text) 7%, var(--wb-surface, var(--wb-bg)));
  --wb-book-strip: var(--wb-secondary, var(--wb-primary));
  display: flex; flex-direction: column; gap: 24px; padding-top: 12px;
}
.wb-book-head { display: flex; flex-direction: column; gap: 8px; }
.wb-book-layout { display: grid; grid-template-columns: minmax(0, 1fr) 360px; gap: 28px; align-items: start; }
.wb-book-chips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 18px; }
.wb-book-chip {
  min-height: 40px; padding: 0 16px; border-radius: 999px; border: 1px solid var(--wb-book-line);
  background: var(--wb-book-paper); color: var(--wb-text); font: inherit; font-weight: 500; font-size: 15px; cursor: pointer;
}
.wb-book-chip[aria-pressed="true"] {
  background: color-mix(in srgb, var(--wb-primary) 88%, #000); border-color: color-mix(in srgb, var(--wb-primary) 88%, #000);
  color: var(--wb-on-primary, #fff);
}
.wb-book-list { display: grid; gap: 12px; }
.wb-book-item {
  display: grid; grid-template-columns: 88px minmax(0, 1fr) auto; gap: 6px 16px; align-items: center;
  padding: 16px 20px; border: 1px solid var(--wb-book-line); border-radius: 14px; background: var(--wb-book-paper);
}
.wb-book-item:has(> .wb-book-photo:empty) { grid-template-columns: minmax(0, 1fr) auto; }
.wb-book-photo { width: 88px; height: 88px; border-radius: 12px; overflow: hidden; background: var(--wb-surface, var(--wb-bg)); }
.wb-book-photo:empty { display: none; }
.wb-book-photo img { width: 100%; height: 100%; object-fit: cover; display: block; }
.wb-book-letter {
  display: grid; place-items: center; width: 100%; height: 100%; font-family: var(--wb-font-heading); font-size: 1.6rem;
  color: var(--wb-primary); background: color-mix(in srgb, var(--wb-book-strip) 18%, var(--wb-book-paper));
}
.wb-book-text h3 { margin: 0; font-family: var(--wb-font-heading); font-weight: 400; font-size: 19px; line-height: 1.15; color: var(--wb-text); }
.wb-book-text p { margin: 2px 0 0; color: var(--wb-muted); font-size: 15px; line-height: 1.55; }
.wb-book-text p:empty { display: none; }
.wb-book-side { display: flex; flex-direction: column; align-items: flex-end; text-align: right; }
.wb-book-price { font-weight: 600; color: var(--wb-primary); white-space: nowrap; }
.wb-book-btn {
  min-height: 40px; margin-top: 6px; padding: 0 22px; border-radius: 999px; border: 1.5px solid currentColor;
  background: transparent; color: var(--wb-primary); font: inherit; font-weight: 600; font-size: 15.5px; cursor: pointer;
}
.wb-book-btn:hover { background: var(--wb-primary); border-color: var(--wb-primary); color: var(--wb-on-primary, #fff); }
.wb-book-btn:focus-visible, .wb-book-chip:focus-visible, .wb-book-submit:focus-visible, .wb-book-form input:focus-visible, .wb-book-form select:focus-visible {
  outline: 3px solid var(--wb-book-strip); outline-offset: 2px;
}
.wb-book-form {
  /* Sticks below the site's own header (the page script measures it) and never taller than the screen. */
  position: sticky; top: var(--wb-book-top, 96px); max-height: calc(100vh - var(--wb-book-top, 96px) - 16px);
  overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; padding: 22px; border: 1px solid var(--wb-book-line); border-top: 5px solid var(--wb-book-strip);
  border-radius: 14px; background: var(--wb-book-paper); color: var(--wb-text);
}
.wb-book-form-title { margin: 0 0 .4em; font-family: var(--wb-font-heading); font-weight: 400; font-size: 21px; line-height: 1.1; color: var(--wb-primary); }
.wb-book-form .field { margin-bottom: 14px; }
.wb-book-form label { display: block; font-weight: 500; font-size: 14.5px; margin: 0 0 4px; }
.wb-book-form input, .wb-book-form select {
  width: 100%; min-height: 46px; padding: 10px 12px; border: 1px solid var(--wb-book-line); border-radius: 10px;
  background: var(--wb-book-paper); color: var(--wb-text); font: inherit; font-size: 16px;
}
.wb-book-pair { display: grid; gap: 14px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 140px), 1fr)); }
.wb-book-total { display: flex; justify-content: space-between; font-weight: 600; margin: 0 0 1em; }
.wb-book-total span:last-child { color: var(--wb-primary); }
.wb-book-submit {
  width: 100%; min-height: 46px; padding: 0 22px; border: 1.5px solid var(--wb-primary); border-radius: 999px; background: var(--wb-primary);
  color: var(--wb-on-primary, #fff); font: inherit; font-weight: 600; font-size: 15.5px; cursor: pointer;
}
/* Total and Add to cart stay at the bottom of the form while its fields scroll. */
.wb-book-form > .wb-book-total, .wb-book-form > .wb-book-submit { position: sticky; z-index: 1; }
.wb-book-form > .wb-book-total { bottom: 46px; margin: 0; padding: 12px 0 14px; background: var(--wb-book-paper); box-shadow: 0 -10px 12px -8px var(--wb-book-paper); }
.wb-book-form > .wb-book-submit { bottom: 0; box-shadow: 0 0 0 22px var(--wb-book-paper); clip-path: inset(0 -22px -22px -22px); }
.wb-book-submit:hover { background: color-mix(in srgb, var(--wb-primary) 80%, #000); }
@container wb-site (max-width: 900px) {
  .wb-book-layout { grid-template-columns: 1fr; }
  .wb-book-form { position: static; max-height: none; overflow: visible; }
  .wb-book-form > .wb-book-total, .wb-book-form > .wb-book-submit { position: static; box-shadow: none; clip-path: none; }
}
@container wb-site (max-width: 560px) {
  .wb-book-item { grid-template-columns: 64px minmax(0, 1fr); padding: 14px; }
  .wb-book-item:has(> .wb-book-photo:empty) { grid-template-columns: minmax(0, 1fr); }
  .wb-book-photo { width: 64px; height: 64px; }
  .wb-book-side { grid-column: 1 / -1; flex-direction: row; align-items: center; justify-content: space-between; }
  .wb-book-btn { margin-top: 0; }
}
`;
