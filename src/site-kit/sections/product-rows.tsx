import type { ReactNode } from "react";
import type { ProductsData } from "../types.ts";

/**
 * Product list designs that show one product per row instead of cards (ProductsSection renders the list, tools and
 * pager; this file draws each row):
 * - "rows": photo on the left, name and description, price and the cart buttons on the right. A product without a
 *   photo shows no photo box, so a list where only some products have photos still lines up.
 * - "menu": a price list: small round photo, name, a dotted leader, the price, and a short description under it.
 */
export type RowDesign = "rows" | "menu";

export const ROW_DESIGNS: readonly RowDesign[] = ["rows", "menu"];

export function rowDesign(design: ProductsData["design"]): RowDesign | null {
  return design === "rows" || design === "menu" ? design : null;
}

/**
 * Category chips for a list limited to one shelf group: only that group's categories. Categories the shop has not
 * grouped (no info) are kept, so a shop without groups keeps every chip.
 */
export function chipsInGroup(
  categories: string[],
  group: string | undefined,
  info: { name: string; group: string | null }[] | undefined,
): string[] {
  const wanted = (group ?? "").trim().toLowerCase();
  if (!wanted || !info?.length) return categories;
  const inGroup = new Set(info.filter((item) => (item.group ?? "").trim().toLowerCase() === wanted).map((item) => item.name.toLowerCase()));
  if (inGroup.size === 0) return categories;
  return categories.filter((name, index) => (index === 0 && name === "All") || inGroup.has(name.toLowerCase()));
}

type RowProps = {
  design: RowDesign;
  name: string;
  description?: string | null;
  label?: string;
  href: string;
  image: { url: string; alt: string } | null;
  price: ReactNode;
  cart: ReactNode;
  attrs: Record<string, string | number>;
  /** Editor samples have no photos: show a lettered placeholder so the layout reads as it will with photos. */
  placeholder?: boolean;
};

/** One product row ("rows" or "menu" design). */
export function ProductRow({ design, name, description, label, href, image, price, cart, attrs, placeholder }: RowProps) {
  const text = (description ?? "").trim() || label || "";
  const photo = image ? <img src={image.url} alt="" loading="lazy" /> : <span className="wb-shop-row-letter">{name.slice(0, 1)}</span>;
  const hasPhoto = Boolean(image) || Boolean(placeholder);
  if (design === "menu") {
    return (
      <article className={`wb-shop-menu-item${hasPhoto ? "" : " no-photo"}`} {...attrs}>
        {hasPhoto && (
          <a className="wb-shop-menu-photo" href={href} tabIndex={-1} aria-hidden="true">
            {photo}
          </a>
        )}
        <div className="wb-shop-menu-body">
          <div className="wb-shop-menu-line">
            <a className="wb-shop-menu-name" href={href}>{name}</a>
            <span className="wb-shop-menu-dots" aria-hidden="true" />
            <span className="wb-shop-price">{price}</span>
          </div>
          {text && <p className="wb-shop-menu-desc">{text}</p>}
        </div>
        <div className="wb-shop-menu-cart">{cart}</div>
      </article>
    );
  }
  return (
    <article className={`wb-shop-row${hasPhoto ? "" : " no-photo"}`} {...attrs}>
      {hasPhoto && (
        <a className="wb-shop-row-photo" href={href} tabIndex={-1} aria-hidden="true">
          {photo}
        </a>
      )}
      <div className="wb-shop-row-body">
        <h3 className="wb-shop-name"><a href={href}>{name}</a></h3>
        {text && <p className="wb-shop-row-desc">{text}</p>}
      </div>
      <div className="wb-shop-row-side">
        <span className="wb-shop-price">{price}</span>
        {cart}
      </div>
    </article>
  );
}

/** Styles for the row designs; colours come from the site theme. */
export const PRODUCT_ROWS_CSS = `
.wb-shop-list.is-rows .wb-shop-grid,
.wb-shop-list.is-menu .wb-shop-grid { display: flex; flex-direction: column; gap: 12px; grid-template-columns: none; }
.wb-shop-row {
  display: grid; grid-template-columns: 96px minmax(0, 1fr) auto; gap: 8px 20px; align-items: center;
  padding: 14px 18px; border: 1px solid var(--wb-border); border-radius: 14px; background: var(--wb-surface, var(--wb-bg));
}
.wb-shop-row.no-photo { grid-template-columns: minmax(0, 1fr) auto; padding: 18px 20px; }
.wb-shop-row-photo { display: block; width: 96px; height: 96px; border-radius: 12px; overflow: hidden; background: color-mix(in srgb, var(--wb-text) 6%, transparent); }
.wb-shop-row-photo img, .wb-shop-menu-photo img { width: 100%; height: 100%; object-fit: cover; display: block; }
.wb-shop-row-letter {
  display: grid; place-items: center; width: 100%; height: 100%; font-size: 1.6rem; font-weight: 700;
  color: var(--wb-primary); background: color-mix(in srgb, var(--wb-primary) 10%, transparent);
}
.wb-shop-row-body { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.wb-shop-row .wb-shop-name { margin: 0; font-size: 1.12rem; }
.wb-shop-row .wb-shop-name a, .wb-shop-menu-name { color: inherit; text-decoration: none; }
.wb-shop-row .wb-shop-name a:hover, .wb-shop-menu-name:hover { color: var(--wb-primary); }
.wb-shop-row-desc, .wb-shop-menu-desc { margin: 0; color: var(--wb-muted); font-size: 0.94rem; line-height: 1.5; }
.wb-shop-row-side { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; text-align: right; }
.wb-shop-row .wb-shop-price, .wb-shop-menu-item .wb-shop-price { font-weight: 700; color: var(--wb-primary); white-space: nowrap; }
.wb-shop-menu-item {
  display: grid; grid-template-columns: 56px minmax(0, 1fr) auto; gap: 6px 16px; align-items: center;
  padding: 12px 0; border-bottom: 1px dashed var(--wb-border);
}
.wb-shop-menu-item.no-photo { grid-template-columns: minmax(0, 1fr) auto; }
.wb-shop-menu-photo { display: block; width: 56px; height: 56px; border-radius: 50%; overflow: hidden; background: color-mix(in srgb, var(--wb-text) 6%, transparent); }
.wb-shop-menu-body { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.wb-shop-menu-line { display: flex; align-items: baseline; gap: 10px; }
.wb-shop-menu-name { font-weight: 600; font-size: 1.05rem; }
.wb-shop-menu-dots { flex: 1; min-width: 24px; border-bottom: 2px dotted color-mix(in srgb, var(--wb-text) 25%, transparent); transform: translateY(-4px); }
@container wb-site (max-width: 640px) {
  .wb-shop-row { grid-template-columns: 72px minmax(0, 1fr); padding: 12px 14px; }
  .wb-shop-row.no-photo { grid-template-columns: minmax(0, 1fr); }
  .wb-shop-row-photo { width: 72px; height: 72px; }
  .wb-shop-row-side { grid-column: 1 / -1; flex-direction: row; align-items: center; justify-content: space-between; }
  .wb-shop-menu-item { grid-template-columns: 48px minmax(0, 1fr); }
  .wb-shop-menu-item.no-photo { grid-template-columns: minmax(0, 1fr); }
  .wb-shop-menu-photo { width: 48px; height: 48px; }
  .wb-shop-menu-cart { grid-column: 1 / -1; }
}
`;
