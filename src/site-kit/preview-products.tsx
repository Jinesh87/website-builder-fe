import { createContext, useContext, type ReactNode } from "react";
import type { ProductsPreviewSample, ShopCatalogProduct } from "./types.ts";

/**
 * A template's own preview product cards (`previewSamples`, added by the server to template previews) as catalog
 * products, for the product list and the product page.
 */
export function previewSampleProducts(samples: ProductsPreviewSample[]): ShopCatalogProduct[] {
  return samples.map((sample, index) => ({
    id: `preview-sample-${index}`,
    name: sample.name,
    slug: sample.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    description: sample.description || null,
    categoryName: sample.categoryName,
    images: sample.imageUrl ? [{ url: sample.imageUrl, alt: sample.name }] : [],
    variants: [
      { id: `preview-sample-v${index}`, name: "Default", pricePaise: sample.pricePaise, quantity: 5, images: [], options: [] },
    ],
  }));
}

const PreviewProductContext = createContext<string | undefined>(undefined);

/** Template previews: the product card last clicked, so the product page shows that product. */
export function PreviewProductProvider({ slug, children }: { slug: string | undefined; children: ReactNode }) {
  return <PreviewProductContext.Provider value={slug}>{children}</PreviewProductContext.Provider>;
}

export function usePreviewProductSlug(): string | undefined {
  return useContext(PreviewProductContext);
}
