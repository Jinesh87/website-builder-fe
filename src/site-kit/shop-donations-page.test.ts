// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from "vitest";
import { SHOP_DESIGN_HOOKS_SCRIPT } from "./shop-design-hooks.ts";

const item = (id: string, name: string, categoryName: string, categoryGroup: string | null) => ({
  id, name, slug: id, description: "", categoryName, categoryGroup, images: [],
  variants: [{ id: `${id}-v`, name: "Standard", pricePaise: 5000, quantity: 9, images: [], options: [] }],
});
const PRODUCTS = [item("a", "Ganapathi Homam", "Homams", "Poojas & Seva"), item("b", "Kumkum", "Store", null), item("d", "Temple renovation", "Donations", "Donations")];

async function page(group: string) {
  document.body.innerHTML = `<div class="wb-site" data-wb-shop-website="11111111-1111-1111-1111-111111111111"><div data-wb-products-chips data-wb-products-for="p"><button>All</button></div>
    <div data-wb-products="p" data-wb-products-group="${group}"><div data-wb-product-card><b data-wb-product-name></b></div></div>
    <form data-wb-booking data-wb-booking-group="${group}"><select data-wb-booking-product></select><button type="submit">Add</button></form></div>`;
  delete (window as { __wbDesignHooksReady?: number }).__wbDesignHooksReady;
  vi.stubGlobal("fetch", vi.fn(async (url: string) => new Response(JSON.stringify(url.includes("/products") ? { products: PRODUCTS } : {}))));
  new Function(SHOP_DESIGN_HOOKS_SCRIPT)();
  for (let i = 0; i < 4; i++) await new Promise((resolve) => setTimeout(resolve, 0));
  const texts = (selector: string) => [...document.querySelectorAll(selector)].map((el) => el.textContent ?? "");
  return { chips: texts("[data-wb-products-chips] button"), rows: texts("[data-wb-product-name]"), options: texts("option").join() };
}
afterEach(() => vi.unstubAllGlobals());

it("a list of every product has no donations: not in the chips, the rows or the booking form", async () => {
  const { chips, rows, options } = await page("*");
  expect(chips).toEqual(["All", "Homams", "Store"]);
  expect(rows).toEqual(["Ganapathi Homam", "Kumkum"]);
  expect(options).not.toContain("Temple renovation");
});

it("the Donate page's own list keeps them", async () => {
  expect((await page("Donations")).options).toContain("Temple renovation");
});
