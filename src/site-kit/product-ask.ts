/**
 * "Request a price" and "Notify me when it's back" on shop products. The buttons carry `data-wb-ask`; on
 * published pages features/site-export/product-ask-runtime.js opens the form and posts it to `<site>/product-ask`.
 */
import type { ShopCatalogProduct } from "./types.ts";
import { formatInr } from "./shop-catalog.tsx";

/** Shown where the price would be. */
export const PRICE_ON_REQUEST = "Price on request";

/** The price line of a product: its price, or "Price on request" when the shop hides it. */
export function shownPrice(product: Pick<ShopCatalogProduct, "priceRequest">, paise: number): string {
  return product.priceRequest ? PRICE_ON_REQUEST : formatInr(paise);
}

/** Editor canvas: the forms only work on the published site. */
export const ASK_EDITOR_NOTE = "Shoppers fill this in on the published site.";

export const PRODUCT_ASK_CSS = `
/* Above the website chat button, which floats over everything else. */
[data-wb-ask-modal] { z-index: 2147483001; font-family: var(--wb-font-body, system-ui, sans-serif); color: var(--wb-text); }
[data-wb-ask-modal] .wb-cart-login-title { font-family: var(--wb-font-heading, inherit); }
.wb-shop-btn.is-ask { width: 100%; }
.wb-shop-notify {
  margin: 0; padding: 0; border: 0; background: none; font: inherit; font-size: 0.8rem; font-weight: 700;
  color: var(--wb-primary); text-decoration: underline; text-underline-offset: 3px; cursor: pointer; text-align: left;
}
.wb-shop-notify[hidden] { display: none; }
.wb-shop-notify:hover { text-decoration-thickness: 2px; }
.wb-ask-form { display: flex; flex-direction: column; gap: 10px; margin-top: 4px; }
.wb-ask-field { display: flex; flex-direction: column; gap: 4px; font-size: 0.8rem; font-weight: 700; color: var(--wb-text); }
.wb-ask-field input, .wb-ask-field textarea {
  width: 100%; box-sizing: border-box; padding: 0.6rem 0.7rem; border-radius: 10px; font: inherit; font-size: 0.92rem;
  font-weight: 400; color: var(--wb-text); background: var(--wb-bg);
  border: 1px solid color-mix(in srgb, var(--wb-text) 18%, transparent);
}
.wb-ask-field textarea { min-height: 76px; resize: vertical; }
.wb-ask-field input:focus, .wb-ask-field textarea:focus {
  outline: 2px solid color-mix(in srgb, var(--wb-primary) 35%, transparent); outline-offset: 1px;
}
.wb-ask-optional { font-weight: 400; color: var(--wb-muted); }
.wb-ask-trap { position: absolute; left: -9999px; width: 1px; height: 1px; overflow: hidden; }
.wb-ask-status { margin: 0; font-size: 0.85rem; line-height: 1.45; }
.wb-ask-status.is-error { color: #b91c1c; }
.wb-ask-done { margin: 6px 0 2px; padding: 14px; border-radius: 12px; line-height: 1.45; font-size: 0.92rem;
  background: color-mix(in srgb, #15803d 10%, var(--wb-bg)); color: #166534; }
`;
