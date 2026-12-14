import { describe, expect, it } from "vitest";
import { checkSeo, isSystemPage, seoItems } from "./site-seo-check.ts";

const page = (over: Partial<Parameters<typeof seoItems>[0][number]> = {}) => ({
  id: "p1",
  name: "About",
  slug: "/about",
  visible: true,
  seoTitle: "About our bakery in Kochi | Rock Bakes",
  seoDescription: "Family bakery in Kochi baking fresh cakes, breads and snacks every morning since 1998. Visit us or order online today.",
  sections: [{ type: "hero" }],
  ...over,
});

describe("site SEO check", () => {
  it("passes a page with a good title and description", () => {
    const [row] = checkSeo(seoItems([page()], []));
    expect(row!.issues).toEqual([]);
  });

  it("flags missing, long and short fields", () => {
    const rows = checkSeo(
      seoItems(
        [
          page({ id: "a", seoTitle: null, seoDescription: null }),
          page({ id: "b", seoTitle: "x".repeat(61), seoDescription: "Too short." }),
          page({ id: "c", seoTitle: "Fine title here", seoDescription: "y".repeat(161) }),
        ],
        [],
      ),
    );
    expect(rows.map((row) => row.issues.map((issue) => issue.code))).toEqual([
      ["no-title", "no-description"],
      ["title-long", "description-short"],
      ["description-long"],
    ]);
  });

  it("flags the same title on a page and a product", () => {
    const rows = checkSeo(
      seoItems([page({ seoTitle: "Plum Cake | Rock" })], [{ id: "x", name: "Plum cake", slug: "plum-cake", seoTitle: "plum cake | rock", seoDescription: null }]),
    );
    expect(rows[0]!.issues.some((issue) => issue.code === "duplicate")).toBe(true);
    expect(rows[1]!.issues.some((issue) => issue.code === "duplicate")).toBe(true);
  });

  it("leaves out hidden pages, system pages and unlisted products", () => {
    const items = seoItems(
      [page({ id: "hidden", visible: false }), page({ id: "login", sections: [{ type: "header" }, { type: "auth" }] }), page({ id: "kept" })],
      [{ id: "off", name: "Old", slug: "old", seoTitle: null, seoDescription: null, listed: false }],
    );
    expect(items.map((item) => item.id)).toEqual(["kept"]);
    expect(isSystemPage({ sections: [] })).toBe(false);
  });
});
