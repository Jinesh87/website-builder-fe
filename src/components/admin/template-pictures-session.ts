import { SHOP_PRODUCTS_PLACE, type TemplateImage } from "../../api/template-images.ts";

/** Places outside the page tabs of the preview. */
const SHARED_PLACES = ["Header", "Footer"];

/** The page filter's choices: pages in order of first use, then Header, Footer and Shop products when used. */
export function pictureFilters(images: TemplateImage[]): string[] {
  const used = new Set(images.flatMap((image) => image.places));
  const pages = [...used].filter(isPagePlace);
  return [...pages, ...[...SHARED_PLACES, SHOP_PRODUCTS_PLACE].filter((place) => used.has(place))];
}

/** Whether a place is a page the preview can show (not Header / Footer / Shop products). */
export const isPagePlace = (place: string) => !SHARED_PLACES.includes(place) && place !== SHOP_PRODUCTS_PLACE;

/** The preview page that shows a picture, or null when it is only in Header / Footer or a product photo. */
export function previewPageOf(image: TemplateImage): string | null {
  return image.places.find(isPagePlace) ?? null;
}

/** Picture id → its replacement url, or null when not replaced. */
export type PicturesSnapshot = Map<string, string | null>;

export function snapshotOf(images: TemplateImage[]): PicturesSnapshot {
  return new Map(images.map((image) => [image.originalUrl, image.replaced ? image.url : null]));
}

/** What Cancel must do to bring each picture changed since the snapshot back: reset it, or put the old replacement back. */
export function undoSteps(snapshot: PicturesSnapshot, images: TemplateImage[]) {
  return images.flatMap((image) => {
    const before = snapshot.get(image.originalUrl) ?? null;
    const now = image.replaced ? image.url : null;
    if (before === now) return [];
    return [{ originalUrl: image.originalUrl, url: before }];
  });
}
