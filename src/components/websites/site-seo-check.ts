/** Rules for the whole-site SEO check: what's missing, too long or repeated on each page and product. */

export const SEO_TITLE_LIMIT = 60;
export const SEO_DESCRIPTION_LIMIT = 160;
export const SEO_DESCRIPTION_MIN = 50;

/** Pages Google shouldn't rank on their own: sign-in, account, ticket portal, and the product template page. */
const SYSTEM_SECTION_TYPES = new Set(["auth", "account", "support_portal", "product_detail"]);

export type SeoItemKind = "page" | "product";

export type SeoItem = {
  kind: SeoItemKind;
  id: string;
  name: string;
  /** Page slug or product slug, shown under the name. */
  path: string;
  title: string;
  description: string;
};

export type SeoIssue = { code: "no-title" | "no-description" | "title-long" | "description-long" | "description-short" | "duplicate"; text: string };

export type SeoCheckRow = SeoItem & { issues: SeoIssue[] };

type PageLike = {
  id: string;
  name: string;
  slug: string;
  visible?: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  sections: { type: string }[];
};

type ProductLike = { id: string; name: string; slug: string; seoTitle: string | null; seoDescription: string | null; listed?: boolean };

export function isSystemPage(page: Pick<PageLike, "sections">): boolean {
  return page.sections.length > 0 && page.sections.every((section) => SYSTEM_SECTION_TYPES.has(section.type) || section.type === "header" || section.type === "footer");
}

export function seoItems(pages: PageLike[], products: ProductLike[]): SeoItem[] {
  return [
    ...pages
      .filter((page) => page.visible !== false && !isSystemPage(page))
      .map((page) => ({
        kind: "page" as const,
        id: page.id,
        name: page.name,
        path: page.slug,
        title: page.seoTitle?.trim() ?? "",
        description: page.seoDescription?.trim() ?? "",
      })),
    ...products
      .filter((product) => product.listed !== false)
      .map((product) => ({
        kind: "product" as const,
        id: product.id,
        name: product.name,
        path: `/product/${product.slug}`,
        title: product.seoTitle?.trim() ?? "",
        description: product.seoDescription?.trim() ?? "",
      })),
  ];
}

export function checkSeo(items: SeoItem[]): SeoCheckRow[] {
  const byTitle = new Map<string, SeoItem[]>();
  for (const item of items) {
    const key = item.title.toLowerCase();
    if (key) byTitle.set(key, [...(byTitle.get(key) ?? []), item]);
  }
  return items.map((item) => {
    const issues: SeoIssue[] = [];
    if (!item.title) issues.push({ code: "no-title", text: "No SEO title" });
    else if (item.title.length > SEO_TITLE_LIMIT) issues.push({ code: "title-long", text: `Title too long (${item.title.length}/${SEO_TITLE_LIMIT})` });
    if (!item.description) issues.push({ code: "no-description", text: "No description" });
    else if (item.description.length > SEO_DESCRIPTION_LIMIT)
      issues.push({ code: "description-long", text: `Description too long (${item.description.length}/${SEO_DESCRIPTION_LIMIT})` });
    else if (item.description.length < SEO_DESCRIPTION_MIN) issues.push({ code: "description-short", text: "Description too short" });
    const twins = item.title ? (byTitle.get(item.title.toLowerCase()) ?? []).filter((other) => other !== item) : [];
    if (twins.length > 0) issues.push({ code: "duplicate", text: `Same title as ${twins.map((other) => `"${other.name}"`).join(", ")}` });
    return { ...item, issues };
  });
}
