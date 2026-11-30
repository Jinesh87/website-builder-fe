import { request } from "./http.ts";

/** Units per day for each delivery slot time, e.g. { "13:00": 20 }. */
export type SlotStock = Record<string, number>;

export type SlotStockSheet = {
  /** "Daily stock per slot" is on (Shop settings → Delivery slots). */
  enabled: boolean;
  slots: { time: string; label: string }[];
  products: {
    id: string;
    name: string;
    categoryName: string | null;
    /** null = the product sells from its normal stock. */
    slotStock: SlotStock | null;
    /** Left today per slot time. */
    leftToday: Record<string, number>;
  }[];
};

const base = (websiteId: string) => `/websites/${websiteId}/shop`;

export const shopSlotStockApi = {
  sheet: (websiteId: string) =>
    request<{ sheet: SlotStockSheet }>(`${base(websiteId)}/slot-stock`).then((data) => data.sheet),

  save: (websiteId: string, productId: string, slotStock: SlotStock | null) =>
    request<{ slotStock: SlotStock | null }>(`${base(websiteId)}/products/${productId}/slot-stock`, {
      method: "PUT",
      body: { slotStock },
    }).then((data) => data.slotStock),
};
