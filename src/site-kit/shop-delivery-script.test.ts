import { describe, expect, it } from "vitest";
import { SHOP_DELIVERY_JS } from "./shop-delivery-script.ts";

type Quote = {
  fee: number;
  label: string;
  free: boolean;
  addForFree: number | null;
  zone: string | null;
  blocked: boolean;
  pending: boolean;
  distanceKm: number | null;
  blockReason: string | null;
};
type Zone = { name: string; pincodes: string[]; pincodePrefixes: string[]; states: string[]; feePaise: number; freeAbovePaise: number | null };
type Rule = {
  enabled: boolean;
  mode?: "flat" | "zones" | "distance";
  label: string;
  flatFeePaise: number;
  freeAbovePaise: number | null;
  freeAfterCoupon?: boolean;
  zones?: Zone[];
  deliverOutsideZones?: boolean;
  origin?: { lat: number; lng: number };
  roadFactor?: number;
  maxDistanceKm?: number | null;
  distancePricing?: { kind: "bands"; bands: { uptoKm: number; feePaise: number }[] } | { kind: "perKm"; baseKm: number; basePaise: number; perKmPaise: number };
};
type Address = { postalCode?: string; state?: string; location?: { lat: number; lng: number } | null } | null;

const { wbQuoteDelivery, wbOrderExtraLines } = new Function(`${SHOP_DELIVERY_JS}; return { wbQuoteDelivery, wbOrderExtraLines };`)() as {
  wbQuoteDelivery: (rule: Rule | null, goodsPaise: number, beforeCouponPaise?: number, address?: Address) => Quote;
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

// Same cases as the backend's "quoteDelivery by zone" tests.
describe("storefront delivery quote by zone", () => {
  const kochi: Zone = { name: "Kochi city", pincodes: ["682001"], pincodePrefixes: ["6820"], states: [], feePaise: 2900, freeAbovePaise: 49_900 };
  const kerala: Zone = { name: "Kerala", pincodes: [], pincodePrefixes: [], states: ["Kerala"], feePaise: 5900, freeAbovePaise: null };
  const zoned: Rule = { ...flat, mode: "zones", flatFeePaise: 9900, zones: [kerala, kochi], deliverOutsideZones: true };

  it("charges the zone the address falls in", () => {
    expect(wbQuoteDelivery(zoned, 30_000, 30_000, { postalCode: "682 016", state: "kerala" })).toMatchObject({
      fee: 2900,
      label: "Delivery (Kochi city)",
      zone: "Kochi city",
      addForFree: 19_900,
    });
    expect(wbQuoteDelivery(zoned, 30_000, 30_000, { postalCode: "695001", state: "KERALA" })).toMatchObject({ fee: 5900, zone: "Kerala" });
    expect(wbQuoteDelivery(zoned, 50_000, 50_000, { postalCode: "682016" })).toMatchObject({ fee: 0, free: true });
    expect(wbQuoteDelivery(zoned, 99_900, 99_900, { postalCode: "695001", state: "Kerala" })).toMatchObject({ fee: 0, free: true });
  });

  it("charges the outside fee, or refuses, outside every zone", () => {
    const outside = { postalCode: "560001", state: "Karnataka" };
    expect(wbQuoteDelivery(zoned, 30_000, 30_000, outside)).toMatchObject({ fee: 9900, label: "Delivery", blocked: false });
    expect(wbQuoteDelivery({ ...zoned, deliverOutsideZones: false }, 30_000, 30_000, outside)).toMatchObject({ fee: 0, blocked: true });
  });

  it("waits for an address before pricing by zone", () => {
    expect(wbQuoteDelivery(zoned, 30_000, 30_000, null)).toMatchObject({ fee: 0, pending: true, blocked: false });
    expect(wbQuoteDelivery(zoned, 30_000, 30_000, { postalCode: "", state: "" })).toMatchObject({ pending: true });
  });

  it("ignores zones in flat mode", () => {
    expect(wbQuoteDelivery({ ...flat, zones: [kochi] }, 10_000, 10_000, { postalCode: "682001" })).toMatchObject({ fee: 4900, zone: null });
  });
});

// Same cases as the backend's "quoteDelivery by distance" tests.
describe("storefront delivery quote by distance", () => {
  const near = { lat: 9.9688, lng: 76.2981 };
  const far = { lat: 10.0261, lng: 76.3125 };
  const banded: Rule = {
    ...flat,
    freeAbovePaise: null,
    mode: "distance",
    origin: { lat: 9.967, lng: 76.2858 },
    roadFactor: 1.3,
    maxDistanceKm: null,
    distancePricing: { kind: "bands", bands: [{ uptoKm: 3, feePaise: 2000 }, { uptoKm: 6, feePaise: 4000 }, { uptoKm: 10, feePaise: 7000 }] },
  };

  it("charges the band the road distance falls in", () => {
    expect(wbQuoteDelivery(banded, 30_000, 30_000, { location: near })).toMatchObject({ fee: 2000, distanceKm: 1.8, label: "Delivery (1.8 km)" });
    expect(wbQuoteDelivery(banded, 30_000, 30_000, { location: far })).toMatchObject({ fee: 7000, distanceKm: 9.4 });
  });

  it("refuses too far or unplaced addresses, and waits while the location loads", () => {
    expect(wbQuoteDelivery({ ...banded, maxDistanceKm: 8 }, 30_000, 30_000, { location: far })).toMatchObject({ blocked: true, blockReason: "tooFar", distanceKm: 9.4 });
    expect(wbQuoteDelivery(banded, 30_000, 30_000, { postalCode: "682016", location: null })).toMatchObject({ blocked: true, blockReason: "noLocation" });
    expect(wbQuoteDelivery(banded, 30_000, 30_000, { postalCode: "682016" })).toMatchObject({ pending: true, blocked: false });
  });

  it("charges a base plus every started km", () => {
    const perKm: Rule = { ...banded, distancePricing: { kind: "perKm", baseKm: 2, basePaise: 2000, perKmPaise: 800 } };
    expect(wbQuoteDelivery(perKm, 30_000, 30_000, { location: far }).fee).toBe(2000 + 8 * 800);
  });
});
