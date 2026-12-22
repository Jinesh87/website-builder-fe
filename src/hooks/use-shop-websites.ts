import { useWebsitePicker } from "./use-website-picker.ts";

/** Browser storage for the last shop website picked, so every shop page opens on it. */
const SELECTED_WEBSITE_KEY = "shop:selectedWebsiteId";

/**
 * The client's websites that have the shop feature, and the one chosen in `?website=<id>`.
 * Without one in the URL, the website last picked on any shop page is used (then the first
 * website), so the choice follows the user around Shop, POS, POS sales and Sales summary.
 * `posOnly` keeps just the shops with the POS till turned on (for the till and POS sales pages).
 */
export function useShopWebsites({ posOnly = false }: { posOnly?: boolean } = {}) {
  return useWebsitePicker(
    SELECTED_WEBSITE_KEY,
    (item) => item.shopFeatureEnabled && (!posOnly || (item.shopEnabled && item.shopPosEnabled && item.activeModules.includes("shop.pos"))),
    posOnly ? "pos" : "shop",
  );
}
