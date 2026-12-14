import { request } from "./http.ts";

/** Search engine fields on a product (empty = built from the name and description on the live page). */
export type ProductSeo = {
  seoTitle: string | null;
  seoDescription: string | null;
  seoKeywords: string[];
};

export type ProductSeoSuggestInput = {
  name: string;
  description?: string;
  categoryName?: string;
  price?: string;
  details?: string[];
  currentTitle?: string | null;
  currentDescription?: string | null;
  keywords?: string[];
};

export type ProductSeoSuggestion = { seoTitle: string; seoDescription: string; keywords: string[] };

export const PRODUCT_SEO_KEYWORDS_MAX = 8;
export const PRODUCT_SEO_KEYWORD_LENGTH_MAX = 60;

const base = (websiteId: string) => `/websites/${websiteId}/shop/products`;

export const productSeoApi = {
  /** AI suggestion; nothing is saved. Charges connects. */
  suggest: (websiteId: string, input: ProductSeoSuggestInput) =>
    request<ProductSeoSuggestion>(`${base(websiteId)}/seo/suggest`, { method: "POST", body: input }),

  /** Saves only the SEO fields of a product. */
  save: (websiteId: string, productId: string, seo: Partial<ProductSeo>) =>
    request<{ seo: ProductSeo }>(`${base(websiteId)}/${productId}/seo`, { method: "PUT", body: seo }).then((data) => data.seo),
};
