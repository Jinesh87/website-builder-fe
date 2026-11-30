import { describe, expect, it } from "vitest";
import { SHOP_DELIVERY_JS } from "./shop-delivery-script.ts";

type Quote = { fee: number; label: string; free: boolean; addForFree: number | null };
type Rule = { enabled: boolean; label: string; flatFeePaise: number; freeAbovePaise: number | null; freeAfterCoupon?: boolean };

const { wbQuoteDelivery, wbOrderExtraLines } = new Function(`${SHOP_DELIVERY_JS}; return { wbQuoteDelivery, wbOrderExtraLines };`)() as {
  wbQuoteDelivery: (rule: Rule | null, goodsPaise: number, beforeCouponPaise?: number) => Quote;
  wbOrderExtraLines: (order: Record<string, unknown>) => { label: string; amount: string }[];
};

const flat: Rule = { enabled: true, label: "Delivery", flatFeePaise: 4900, freeAbovePaise: 99_900 };

// Same cases as the backend's shop-delivery-pricing.test.ts: the cart must show what checkout charges.
describe("storefront delivery quote", () => {
  it("is free when the shop has no delivery rule or it is off", () => {
    expect(wbQuoteDelivery(null, 50_000)).toMatchObject({ fee: 0, free: false });
    expect(wbQuoteDelivery({ ...flat, enabled: false }, 50_000)).toMatchObject({ fee: 0, free: false });
  });

  it("charges the flat fee below the free-delivery amount and free from it", () => {
    expect(wbQuoteDelivery(flat, 60_000)).toMatchObject({ fee: 4900, addForFree: 39_900, free: false });
    expect(wbQuoteDelivery(flat, 99_900)).toMatchObject({ fee: 0, free: true });
  });

  it("checks free delivery before or after the coupon, like the backend", () => {
    expect(wbQuoteDelivery(flat, 90_000, 120_000)).toMatchObject({ fee: 4900 });
    expect(wbQuoteDelivery({ ...flat, freeAfterCoupon: false }, 90_000, 120_000)).toMatchObject({ fee: 0, free: true });
  });

  it("lists coupon and delivery lines for an order view", () => {
    expect(wbOrderExtraLines({ discountPaise: 5000, couponCode: "SAVE50", deliveryPaise: 4900, deliveryLabel: "Home delivery" })).toEqual([
      { label: "Coupon SAVE50", amount: "−₹50" },
      { label: "Home delivery", amount: "₹49" },
    ]);
    expect(wbOrderExtraLines({ deliveryPaise: 0 })).toEqual([]);
  });
});
