// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import ProductsSection from "./ProductsSection.tsx";
import { ShopCatalogProvider } from "../shop-catalog.tsx";
import { SECTION_PRESETS } from "../registry.ts";
import { SHOP_DESIGN_HOOKS_SCRIPT } from "../shop-design-hooks.ts";
import type { ProductsData, SectionOf, ShopCatalogProduct } from "../types.ts";

const STARS = ["Ashwathi", "Rohini"];
const PRODUCTS = [
  { id: "pu", slug: "pushpanjali", name: "Pushpanjali", variants: STARS.map((star) => ({ id: `pu-${star}`, pricePaise: 3000, options: [{ name: "Birth Star", value: star }] })) },
  { id: "gh", slug: "ganapathi-homam", name: "Ganapathi Homam", variants: STARS.map((star) => ({ id: `gh-${star}`, pricePaise: 35000, options: [{ name: "Birth Star", value: star }] })) },
];
const catalogProduct = (id: string, name: string): ShopCatalogProduct => ({
  id, name, slug: id, description: "", categoryName: "Poojas", images: [],
  variants: [{ id: `${id}-v`, name: "Default", pricePaise: 3000, quantity: 3, images: [], options: [] }],
});

function render(showPhone: boolean) {
  const section = SECTION_PRESETS.find((preset) => preset.key === "shop-product-list-booking")!.create() as SectionOf<"products">;
  const data = section.data as ProductsData;
  section.data = { ...data, booking: { ...data.booking, showPhone } } as never;
  const catalog = { live: true, websiteId: "w1", products: [catalogProduct("pu", "Pushpanjali")], list: { search: "", category: "All", sort: "featured", page: 1, pageSize: 24, total: 1, categories: ["Poojas"] } } as never;
  return renderToStaticMarkup(<ShopCatalogProvider value={catalog}><ProductsSection section={section} /></ShopCatalogProvider>);
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
const pick = (el: Element | null | undefined, value: string) => {
  const field = el as HTMLInputElement | HTMLSelectElement;
  field.value = value;
  field.dispatchEvent(new Event(field.tagName === "SELECT" ? "change" : "input"));
};
afterEach(() => vi.unstubAllGlobals());

describe("booking form mobile number", () => {
  it("is off by default and a required phone box when switched on", () => {
    expect(render(false)).not.toContain('type="tel"');
    const html = render(true);
    expect(html).toMatch(/<label[^>]*>Mobile number<\/label><input[^>]*type="tel"[^>]*required=""[^>]*data-wb-booking-note="Mobile number"/);
  });

  it("is asked once and kept with every booked offering", async () => {
    document.body.innerHTML = `<div class="wb-site" data-wb-shop-website="11111111-1111-1111-1111-111111111111">${render(true)}</div>`;
    delete (window as { __wbDesignHooksReady?: number }).__wbDesignHooksReady;
    const added: { variantId: string; note: string }[] = [];
    vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
      if (url.includes("/products")) return new Response(JSON.stringify({ products: PRODUCTS }));
      if (init?.body) added.push(JSON.parse(String(init.body)));
      return new Response(JSON.stringify({ ok: true }));
    }));
    new Function(SHOP_DESIGN_HOOKS_SCRIPT)();
    await flush(); await flush();
    const form = document.querySelector<HTMLFormElement>("form[data-wb-booking]")!;
    pick(form.querySelector('[data-wb-booking-note="Devotee name"]'), "Ananya");
    pick(form.querySelector("[data-wb-booking-option]"), "Rohini");
    form.querySelector<HTMLButtonElement>(".wb-book-add")!.click();
    const second = form.querySelector(".wb-book-offering")!;
    pick(second.querySelector("[data-wb-booking-product]"), "gh");
    pick(second.querySelector("[data-wb-booking-note]"), "Rahul");
    pick(second.querySelector("[data-wb-booking-option]"), "Ashwathi");
    expect(form.querySelectorAll('input[type="tel"]').length).toBe(1);
    pick(form.querySelector('input[type="tel"]'), "+91 98765 43210");
    form.dispatchEvent(new Event("submit", { cancelable: true }));
    for (let i = 0; i < 6; i++) await flush();
    expect(added.map((line) => line.variantId)).toEqual(["pu-Rohini", "gh-Ashwathi"]);
    for (const line of added) expect(line.note).toContain("Mobile number: +91 98765 43210");
  });
});
