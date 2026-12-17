import { request } from "./http.ts";

export type OfferDisplay = "bar" | "popup";
export type OfferStatus = "scheduled" | "live" | "ended" | "paused";
/** Which products a discount covers. */
export type OfferAppliesTo = "all" | "categories" | "products";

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
  startsAt: string;
  endsAt: string;
  paused: boolean;
  status: OfferStatus;
  updatedAt: string;
};

export function offersApi(websiteId: string) {
  const base = `/websites/${websiteId}/offers`;
  return {
    list: () => request<{ offers: Offer[] }>(base).then((data) => data.offers),
    create: (input: OfferInput) => request<{ offer: Offer }>(base, { method: "POST", body: input }).then((data) => data.offer),
    update: (id: string, input: OfferInput) => request<{ offer: Offer }>(`${base}/${id}`, { method: "PUT", body: input }).then((data) => data.offer),
    setPaused: (id: string, paused: boolean) =>
      request<{ offer: Offer }>(`${base}/${id}/paused`, { method: "PATCH", body: { paused } }).then((data) => data.offer),
    remove: (id: string) => request<void>(`${base}/${id}`, { method: "DELETE" }),
  };
}
