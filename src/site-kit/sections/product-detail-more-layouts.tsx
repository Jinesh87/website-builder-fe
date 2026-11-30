import type { ReactNode } from "react";
import type { ProductDetailData } from "../types.ts";

/**
 * More product detail designs. They reuse the section's building blocks (gallery, price, options,
 * cart buttons…), so the live variant script and cart script work unchanged; only the order and
 * look differ. Every one puts the option choices before the buttons and says the price includes tax.
 */
export const MORE_PRODUCT_DESIGNS = ["accordion", "showroom", "boutique"] as const;
export type MoreProductDesign = (typeof MORE_PRODUCT_DESIGNS)[number];

export function isMoreProductDesign(design: ProductDetailData["design"]): design is MoreProductDesign {
  return (MORE_PRODUCT_DESIGNS as readonly string[]).includes(design ?? "");
}

export type ProductLayoutParts = {
  gallery: ReactNode;
  heading: ReactNode;
  /** Price and stock line. */
  price: ReactNode;
  /** Cart and buy buttons. */
  actions: ReactNode;
  options: ReactNode;
  deliveryNote: ReactNode;
  couponOffers: ReactNode;
  description: ReactNode;
  /** Cancellation policy card. */
  policy: ReactNode;
  returns: ReactNode;
  /** Short facts from the shop's real settings, such as "7-day returns". */
  highlights: string[];
};

const TAX_NOTE = "Inclusive of all taxes";

function Highlights({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return (
    <ul className="wb-product-highlights" aria-label="Shopping highlights">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

/** A collapsible row; works without any script. */
function Fold({ title, open, children }: { title: string; open?: boolean; children: ReactNode }) {
  return (
    <details className="wb-product-fold" open={open}>
      <summary>
        <span>{title}</span>
        <span className="wb-product-fold-icon" aria-hidden="true" />
      </summary>
      <div className="wb-product-fold-body">{children}</div>
    </details>
  );
}

function folds(parts: ProductLayoutParts, openFirst: boolean) {
  return (
    <div className="wb-product-folds">
      {parts.description ? (
        <Fold title="Description" open={openFirst}>
          {parts.description}
        </Fold>
      ) : null}
      {parts.policy ? <Fold title="Cancellation">{parts.policy}</Fold> : null}
      {parts.returns ? <Fold title="Returns">{parts.returns}</Fold> : null}
    </div>
  );
}

function priceBlock(parts: ProductLayoutParts) {
  return (
    <div className="wb-product-price-block">
      {parts.price}
      <p className="wb-product-tax">{TAX_NOTE}</p>
    </div>
  );
}

export function moreProductLayout(design: MoreProductDesign, parts: ProductLayoutParts): ReactNode {
  if (design === "accordion") {
    // Photos with visible thumbnails; a sticky column with everything in buying order, details folded away.
    return (
      <>
        {parts.gallery}
        <div className="wb-product-copy">
          {parts.heading}
          {priceBlock(parts)}
          {parts.options}
          {parts.actions}
          {parts.deliveryNote}
          {parts.couponOffers}
          <Highlights items={parts.highlights} />
          {folds(parts, true)}
        </div>
      </>
    );
  }
  if (design === "showroom") {
    // Tall photo beside a bold buy panel (which sticks to the bottom of phone screens),
    // then a band of shop promises and a wide description.
    // The photo and buy panel get their own grid: a sticky panel stays inside its grid, so it must not
    // share one with the promise band and description below, or it slides over them on scroll.
    return (
      <>
        <div className="wb-product-showroom-top">
          {parts.gallery}
          <div className="wb-product-copy">
            {parts.heading}
            {priceBlock(parts)}
            {parts.couponOffers}
            {parts.options}
            {parts.actions}
            {parts.deliveryNote}
          </div>
        </div>
        {parts.highlights.length > 0 || parts.policy || parts.returns ? (
          <div className="wb-product-promises">
            <Highlights items={parts.highlights} />
            <div className="wb-product-promise-cards">
              {parts.policy}
              {parts.returns}
            </div>
          </div>
        ) : null}
        {parts.description ? (
          <section className="wb-product-story">
            <h3 className="wb-product-details-title">About this product</h3>
            {parts.description}
          </section>
        ) : null}
      </>
    );
  }
  // Boutique: quiet and spacious, hairline rules, folded details.
  return (
    <>
      {parts.gallery}
      <div className="wb-product-copy">
        {parts.heading}
        {priceBlock(parts)}
        {parts.options}
        {parts.actions}
        {parts.deliveryNote}
        {parts.couponOffers}
        {folds(parts, false)}
      </div>
    </>
  );
}

export const PRODUCT_DETAIL_MORE_CSS = `
.wb-product-price-block { display: grid; gap: 4px; }
.wb-product-tax { margin: 0; font-size: 0.78rem; color: var(--wb-muted); }
.wb-product-highlights {
  display: flex; flex-wrap: wrap; gap: 8px; margin: 0; padding: 0; list-style: none;
}
.wb-product-highlights li {
  display: inline-flex; align-items: center; gap: 6px; padding: 0.4rem 0.75rem; border-radius: 999px;
  font-size: 0.8rem; font-weight: 600; color: var(--wb-text);
  background: color-mix(in srgb, var(--wb-text) 6%, var(--wb-bg));
}
.wb-product-highlights li::before {
  content: ""; width: 0.7em; height: 0.38em; margin-top: -0.2em;
  border-left: 2px solid #15803d; border-bottom: 2px solid #15803d; transform: rotate(-45deg);
}
.wb-product-folds { display: grid; border-top: 1px solid color-mix(in srgb, var(--wb-text) 12%, transparent); }
.wb-product-fold { border-bottom: 1px solid color-mix(in srgb, var(--wb-text) 12%, transparent); }
.wb-product-fold > summary {
  display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 2px;
  cursor: pointer; list-style: none; font-size: 0.9rem; font-weight: 650; color: var(--wb-text);
}
.wb-product-fold > summary::-webkit-details-marker { display: none; }
.wb-product-fold-icon { position: relative; width: 12px; height: 12px; flex-shrink: 0; }
.wb-product-fold-icon::before, .wb-product-fold-icon::after {
  content: ""; position: absolute; left: 0; right: 0; top: 50%; height: 1.5px; margin-top: -0.75px;
  background: currentColor; transition: transform .15s ease;
}
.wb-product-fold-icon::after { transform: rotate(90deg); }
.wb-product-fold[open] .wb-product-fold-icon::after { transform: rotate(0deg); }
.wb-product-fold-body { padding: 0 2px 16px; }
/* Inside a fold the card chrome and repeated headings are noise. */
.wb-product-fold-body .wb-product-policy,
.wb-product-fold-body .wb-product-returns { padding: 0; border: 0; background: transparent; }
.wb-product-fold-body .wb-product-policy-label,
.wb-product-fold-body .wb-product-returns-label { display: none; }
/* The returns block uses its compact form in these designs: label and day pill on one row. */
.wb-product-returns-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 4px; }
.wb-product-fold-body .wb-product-desc { margin: 0; line-height: 1.65; white-space: pre-line; }

/* Accordion: visible thumbnails under the photo, sticky buying column. */
.wb-shop-detail.is-accordion .wb-product { grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr); }
.wb-shop-detail.is-accordion .wb-product-hero { border-radius: 16px; }
.wb-shop-detail.is-accordion .wb-product-thumb { width: 72px; height: 72px; }
.wb-shop-detail.is-accordion .wb-product-copy { position: sticky; top: 96px; gap: 18px; }
.wb-shop-detail.is-accordion .wb-product-buy-meta .wb-product-price { font-size: 1.75rem; }
.wb-shop-detail.is-accordion .wb-product-actions .wb-shop-btn { padding: 0.85rem 1rem; font-size: 0.95rem; border-radius: 12px; }

/* Showroom: tall photo, bold panel, promise band, wide story. */
.wb-shop-detail.is-showroom .wb-product { display: flex; flex-direction: column; align-items: stretch; gap: 40px; }
.wb-shop-detail.is-showroom .wb-product-showroom-top {
  display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr); gap: clamp(28px, 4vw, 56px); align-items: start;
}
.wb-shop-detail.is-showroom .wb-product-hero { aspect-ratio: 4 / 5; padding: 7%; border-radius: 6px; }
.wb-shop-detail.is-showroom .wb-product-thumb { width: 64px; height: 80px; border-radius: 4px; }
.wb-shop-detail.is-showroom .wb-product-copy { position: sticky; top: 96px; gap: 20px; }
.wb-shop-detail.is-showroom .wb-product-heading .wb-shop-title { font-size: clamp(2rem, 3.4vw, 3rem); line-height: 1.05; }
.wb-shop-detail.is-showroom .wb-product-buy-meta .wb-product-price { font-size: 2rem; }
.wb-shop-detail.is-showroom .wb-option-value { min-width: 3.4rem; padding: 0.75rem 1.1rem; border-radius: 4px; font-weight: 600; }
.wb-shop-detail.is-showroom .wb-product-actions .wb-shop-action-row { flex-direction: column-reverse; }
.wb-shop-detail.is-showroom .wb-product-actions .wb-shop-btn {
  padding: 1rem; border-radius: 4px; font-size: 0.95rem; letter-spacing: 0.04em; text-transform: uppercase;
}
.wb-shop-detail.is-showroom .wb-product-promises {
  display: grid; gap: 16px; padding: 28px;
  border-radius: 8px; background: color-mix(in srgb, var(--wb-text) 4%, var(--wb-bg));
}
.wb-shop-detail.is-showroom .wb-product-promise-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }
.wb-shop-detail.is-showroom .wb-product-promise-cards > * { margin: 0; padding: 16px 18px; border: 0; border-radius: 6px; background: var(--wb-bg); }
.wb-shop-detail.is-showroom .wb-product-story { display: grid; gap: 12px; max-width: 760px; }
.wb-shop-detail.is-showroom .wb-product-story .wb-product-desc { margin: 0; font-size: 1.05rem; line-height: 1.75; white-space: pre-line; }

/* Boutique: generous space, hairlines, underlined option text, square buttons. */
.wb-shop-detail.is-boutique .wb-product { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: clamp(32px, 6vw, 96px); }
.wb-shop-detail.is-boutique .wb-product-hero {
  padding: 10%; border-radius: 0; background: color-mix(in srgb, var(--wb-primary) 6%, var(--wb-bg));
}
.wb-shop-detail.is-boutique .wb-product-thumbs { gap: 8px; }
.wb-shop-detail.is-boutique .wb-product-thumb { width: 60px; height: 60px; border-radius: 0; }
.wb-shop-detail.is-boutique .wb-product-copy { gap: 24px; padding-top: 12px; }
.wb-shop-detail.is-boutique .wb-shop-category { letter-spacing: 0.22em; color: var(--wb-muted); }
.wb-shop-detail.is-boutique .wb-product-heading .wb-shop-title {
  font-family: var(--wb-font-display, var(--wb-font-heading)); font-weight: 400;
  font-size: clamp(2.1rem, 4vw, 3.2rem); line-height: 1.05; letter-spacing: -0.01em;
}
.wb-shop-detail.is-boutique .wb-product-price-block {
  padding: 16px 0; border-block: 1px solid color-mix(in srgb, var(--wb-text) 12%, transparent);
}
.wb-shop-detail.is-boutique .wb-product-buy-meta .wb-product-price { font-size: 1.45rem; font-weight: 500; letter-spacing: 0.02em; }
.wb-shop-detail.is-boutique .wb-option-name { letter-spacing: 0.18em; }
.wb-shop-detail.is-boutique .wb-option-values { gap: 4px 14px; }
.wb-shop-detail.is-boutique .wb-option-value {
  min-width: 2.25rem; min-height: 2.5rem; padding: 0.45rem 0.25rem; border: 0; border-bottom: 1.5px solid transparent; border-radius: 0;
  background: transparent; color: var(--wb-muted);
}
.wb-shop-detail.is-boutique .wb-option-value:hover { color: var(--wb-text); }
.wb-shop-detail.is-boutique .wb-option-value.is-active { color: var(--wb-text); background: transparent; border-bottom-color: var(--wb-text); }
.wb-shop-detail.is-boutique .wb-product-actions .wb-shop-action-row { flex-direction: column-reverse; gap: 10px; }
.wb-shop-detail.is-boutique .wb-product-actions .wb-shop-btn {
  padding: 1rem; border-radius: 0; font-size: 0.8rem; letter-spacing: 0.16em; text-transform: uppercase;
}
.wb-shop-detail.is-boutique .wb-product-actions .wb-shop-btn.is-buy { background: var(--wb-text); color: var(--wb-bg); }
.wb-shop-detail.is-boutique .wb-product-delivery { padding: 0; border: 0; background: transparent; }
.wb-shop-detail.is-boutique .wb-product-coupons { border-radius: 0; }

@container wb-site (max-width: 800px) {
  .wb-shop-detail.is-accordion .wb-product,
  .wb-shop-detail.is-showroom .wb-product-showroom-top,
  .wb-shop-detail.is-boutique .wb-product { grid-template-columns: minmax(0, 1fr); }
  .wb-shop-detail.is-accordion .wb-product-copy,
  .wb-shop-detail.is-showroom .wb-product-copy { position: static; }
  .wb-shop-detail.is-showroom .wb-product-hero { aspect-ratio: 1; }
  .wb-shop-detail.is-showroom .wb-product-promises { padding: 18px; }
  /* Phones: the buttons ride along the bottom of the screen while the shopper reads and picks options. */
  .wb-shop-detail.is-showroom .wb-product-actions {
    position: sticky; bottom: 0; z-index: 5; margin-inline: -16px; padding: 10px 16px calc(10px + env(safe-area-inset-bottom));
    background: var(--wb-bg); box-shadow: 0 -8px 24px color-mix(in srgb, var(--wb-text) 10%, transparent);
  }
  .wb-shop-detail.is-showroom .wb-product-actions .wb-shop-action-row { flex-direction: row-reverse; }
  .wb-shop-detail.is-showroom .wb-product-actions .wb-shop-btn { padding: 0.85rem; }
}
`;
