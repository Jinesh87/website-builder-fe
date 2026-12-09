import { request } from "./http.ts";

/** A picture of a built-in template in Super Admin's "Change pictures". */
export type TemplateImage = {
  /** The picture in the template's code, or an empty spot's key (`slot:…`); its id for replacing or resetting. */
  originalUrl: string;
  /** What websites and the gallery get: the replacement, or the original. */
  url: string;
  alt: string;
  /** Pages (and Header / Footer) it appears on. */
  places: string[];
  replaced: boolean;
  /** An empty spot the template draws a placeholder for; `url` is "" until a picture is added. */
  spot: boolean;
  /** A sample product photo (Shop → Products of new websites); `alt` names its products, `places` is [SHOP_PRODUCTS_PLACE]. */
  product: boolean;
  /** A product card only the template's preview and gallery show (also `product` and `spot`); websites don't get it. */
  previewOnly: boolean;
};

/** The place of sample product photos. */
export const SHOP_PRODUCTS_PLACE = "Shop products";

export type TemplateImages = {
  template: { id: string; key: string; name: string };
  images: TemplateImage[];
  /** Template Studio's media library, where template pictures are uploaded and picked. */
  mediaClientId: string;
};

/** Super Admin: replace pictures of a built-in template. */
export function adminTemplateImagesApi(templateId: string) {
  const base = `/admin/templates/${templateId}/images`;
  return {
    list: () => request<TemplateImages>(base),
    replace: (originalUrl: string, url: string) =>
      request<TemplateImages>(base, {
        method: "PUT",
        body: { originalUrl, url },
      }),
    reset: (originalUrl: string) =>
      request<TemplateImages>(`${base}/reset`, {
        method: "POST",
        body: { originalUrl },
      }),
  };
}

/** Template key → picture id → new url. */
export type TemplateImageReplacements = Record<string, Record<string, string>>;

let replacements: Promise<TemplateImageReplacements> | null = null;

/** Replaced pictures of built-in templates for the gallery; one request per page load, retried after a failure. */
export function loadTemplateImageReplacements(): Promise<TemplateImageReplacements> {
  replacements ??= request<{ replacements: TemplateImageReplacements }>("/template-images")
    .then((data) => data.replacements)
    .catch((error: unknown) => {
      replacements = null;
      throw error;
    });
  return replacements;
}

/** After Super Admin changes a picture, so this tab's gallery shows it. */
export function forgetTemplateImageReplacements(): void {
  replacements = null;
}
