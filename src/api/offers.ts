import { request } from "./http.ts";

export type OfferDisplay = "bar" | "popup";
export type OfferStatus = "scheduled" | "live" | "ended" | "paused";
/** Which products a discount covers. */
export type OfferAppliesTo = "all" | "categories" | "products";

/** How the offer looks; a null colour = automatic. */
export type OfferDesign = {
  look: "solid" | "gradient" | "light" | "ticket" | "dark" | "outline" | "glass" | "pattern";
  /** Banners only. */
  position: "bottom" | "top" | "corner";
  shape: "square" | "rounded" | "round";
  size: "small" | "medium" | "large";
  /** Popups only. */
  imagePlace: "top" | "side" | "cover";
  color: string | null;
  textColor: string | null;
  buttonColor: string | null;
  animation: "slide" | "fade" | "zoom" | "bounce" | "none";
  buttonEffect: "none" | "pulse" | "shine";
  countdown: boolean;
};

/** What the form sends; times are ISO strings. */
export type OfferInput = {
  title: string;
  message: string;
  display: OfferDisplay;
  buttonLabel: string;
  buttonLink: string;
  /** Percent off product prices while live; null = an announcement only. */
  discountPercent: number | null;
  appliesTo: OfferAppliesTo;
  categoryIds: string[];
  productIds: string[];
  imageUrl: string;
  design: OfferDesign;
  startsAt: string;
  endsAt: string;
  paused: boolean;
};

export type Offer = {
  id: string;
  title: string;
  message: string | null;
  display: OfferDisplay;
  buttonLabel: string | null;
  buttonLink: string | null;
  discountPercent: number | null;
  appliesTo: OfferAppliesTo;
  categoryIds: string[];
  productIds: string[];
  imageUrl: string | null;
  design: OfferDesign;
  startsAt: string;
  endsAt: string;
  paused: boolean;
  status: OfferStatus;
  updatedAt: string;
};

export type OfferPreviewInput = Pick<OfferInput, "title" | "message" | "display" | "buttonLabel" | "discountPercent" | "imageUrl" | "design">;

export function offersApi(websiteId: string) {
  const base = `/websites/${websiteId}/offers`;
  return {
    list: () => request<{ offers: Offer[] }>(base).then((data) => data.offers),
    /** The offer as a small web page for the form, and the website's main colour. */
    preview: (input: OfferPreviewInput) => request<{ html: string; siteColor: string }>(`${base}/preview`, { method: "POST", body: input }),
    create: (input: OfferInput) => request<{ offer: Offer }>(base, { method: "POST", body: input }).then((data) => data.offer),
    update: (id: string, input: OfferInput) => request<{ offer: Offer }>(`${base}/${id}`, { method: "PUT", body: input }).then((data) => data.offer),
    setPaused: (id: string, paused: boolean) =>
      request<{ offer: Offer }>(`${base}/${id}/paused`, { method: "PATCH", body: { paused } }).then((data) => data.offer),
    remove: (id: string) => request<void>(`${base}/${id}`, { method: "DELETE" }),
  };
}
