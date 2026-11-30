import { request } from "./http.ts";

/** How the shop charges for delivering online orders. */
export type ShopDeliverySettings = {
  enabled: boolean;
  mode: "flat";
  label: string;
  /** Charge per order, GST included. */
  flatFeePaise: number;
  /** Free from this goods total (after any coupon). */
  freeAbovePaise: number | null;
  /** True: free delivery is checked after any coupon. False: before it. */
  freeAfterCoupon: boolean;
  /** Null = the shop's default GST percent. */
  gstPercent: number | null;
  shopGstPercent: number;
};

export type ShopDeliveryInput = Omit<ShopDeliverySettings, "mode" | "shopGstPercent">;

const path = (websiteId: string) => `/websites/${websiteId}/shop/delivery`;

export const shopDeliveryApi = {
  get: (websiteId: string) =>
    request<{ delivery: ShopDeliverySettings }>(path(websiteId)).then((data) => data.delivery),

  update: (websiteId: string, input: ShopDeliveryInput) =>
    request<{ delivery: ShopDeliverySettings }>(path(websiteId), { method: "PUT", body: input }).then(
      (data) => data.delivery,
    ),
};
