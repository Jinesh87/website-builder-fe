import { request } from "./http.ts";

/** Units per day for each delivery slot time, e.g. { "13:00": 20 }, or for the whole day: { day: 8 }. */
export type SlotStock = Record<string, number>;

/** Key of the whole-day number in SlotStock. */
export const WHOLE_DAY = "day";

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
    /** Whole-day stock: left today for the whole day; null otherwise. */
    dayLeftToday: number | null;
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
