import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import ProductsSection from "./ProductsSection.tsx";
import { ShopCatalogProvider } from "../shop-catalog.tsx";
import { SECTION_PRESETS } from "../registry.ts";
import { chipsInGroup } from "./product-rows.tsx";
import type { SectionOf, ShopCatalogProduct } from "../types.ts";

const product = (id: string, name: string, image: boolean, categoryName = "Daily"): ShopCatalogProduct => ({
  id,
  name,
  slug: id,
  description: `${name} description`,
  categoryName,
  images: image ? [{ url: `https://img.test/${id}.jpg`, alt: name }] : [],
  variants: [{ id: `${id}-v`, name: "Default", pricePaise: 5000, quantity: 3, images: [], options: [] }],
});

function render(key: string, products?: ShopCatalogProduct[]) {
  const section = SECTION_PRESETS.find((preset) => preset.key === key)!.create() as SectionOf<"products">;
  const catalog = products
    ? ({ live: true, websiteId: "w1", products, list: { search: "", category: "All", sort: "featured", page: 1, pageSize: 24, total: products.length, categories: ["Daily"] } } as never)
    : null;
  return renderToStaticMarkup(<ShopCatalogProvider value={catalog}><ProductsSection section={section} /></ShopCatalogProvider>);
}

describe("product list row designs", () => {
  it("photo rows: a photo only where the product has one, with the description and price", () => {
    const html = render("shop-product-list-rows", [product("a", "Ganapathi Homam", true), product("b", "Neyvilakku", false)]);
    expect(html).toContain("wb-shop-list is-rows");
    expect(html.match(/class="wb-shop-row"/g)).toHaveLength(1);
    expect(html.match(/class="wb-shop-row no-photo"/g)).toHaveLength(1);
    expect(html).toContain("https://img.test/a.jpg");
    expect(html).toContain("Neyvilakku description");
    expect(html).toContain("₹50");
  });

  it("price menu: name, dotted leader and price", () => {
    const html = render("shop-product-list-menu", [product("a", "Pushpanjali", true)]);
    expect(html).toContain("wb-shop-list is-menu");
    expect(html).toContain("wb-shop-menu-dots");
    expect(html).toContain("Pushpanjali");
  });

  it("editor samples show a lettered placeholder photo", () => {
    const html = render("shop-product-list-rows");
    expect(html).toContain("wb-shop-row-letter");
    expect(html).not.toContain("no-photo");
  });

  it("booking list: rows the shop script fills, Book buttons and a booking form for the same group", () => {
    const section = SECTION_PRESETS.find((preset) => preset.key === "shop-product-list-booking")!.create() as SectionOf<"products">;
    section.data.categoryGroup = "Poojas & Seva";
    const catalog = { live: true, websiteId: "w1", products: [product("a", "Ganapathi Homam", true), product("b", "Neyvilakku", false)], list: { search: "", category: "All", sort: "featured", page: 1, pageSize: 24, total: 2, categories: ["Daily"] } } as never;
    const html = renderToStaticMarkup(<ShopCatalogProvider value={catalog}><ProductsSection section={section} /></ShopCatalogProvider>);
    expect(html).toContain('data-wb-products-group="Poojas &amp; Seva"');
    expect(html).toContain('data-wb-booking-group="Poojas &amp; Seva"');
    expect(html.match(/data-wb-product-card=""/g)).toHaveLength(1);
    // The card the script copies keeps an empty photo box; it puts each product's own photo in.
    expect(html).toMatch(/data-wb-product-card=""><div class="wb-book-photo" data-wb-product-image=""><\/div>/);
    expect(html.match(/data-wb-product-book=""/g)).toHaveLength(2);
    for (const mark of ["data-wb-booking-product", "data-wb-booking-option", "data-wb-booking-qty", "data-wb-booking-total", 'data-wb-booking-note="Devotee name"', 'data-wb-booking-note="Date"']) expect(html).toContain(mark);
    expect(html).toContain("Add to cart");
  });

  it("booking list of every product leaves out donations; the Donations group itself still lists them", () => {
    const list = [product("a", "Ganapathi Homam", false), { ...product("d", "Temple renovation", false, "Donations"), categoryGroup: "Donations" }];
    expect(render("shop-product-list-booking", list)).toContain("Ganapathi Homam");
    expect(render("shop-product-list-booking", list)).not.toMatch(/Temple renovation|Donations/);
    const section = SECTION_PRESETS.find((preset) => preset.key === "shop-product-list-booking")!.create() as SectionOf<"products">;
    section.data.categoryGroup = "Donations";
    const catalog = { live: true, websiteId: "w1", products: list, list: { search: "", category: "All", sort: "featured", page: 1, pageSize: 24, total: 2, categories: ["Daily", "Donations"] } } as never;
    expect(renderToStaticMarkup(<ShopCatalogProvider value={catalog}><ProductsSection section={section} /></ShopCatalogProvider>)).toContain("Temple renovation");
  });

  it("chips of a group-limited list are that group's categories", () => {
    const info = [
      { name: "Daily", group: "Poojas & Seva" },
      { name: "Homams", group: "Poojas & Seva" },
      { name: "Prasadam", group: "Store" },
    ];
    expect(chipsInGroup(["All", "Daily", "Homams", "Prasadam"], "poojas & seva", info)).toEqual(["All", "Daily", "Homams"]);
    expect(chipsInGroup(["All", "Daily", "Prasadam"], "", info)).toEqual(["All", "Daily", "Prasadam"]);
    expect(chipsInGroup(["All", "Daily"], "Unknown group", info)).toEqual(["All", "Daily"]);
  });
});
