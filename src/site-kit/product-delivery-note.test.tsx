import { describe, expect, it } from "vitest";
import { deliveryNoteLines, SAMPLE_DELIVERY } from "./product-delivery-note.tsx";

describe("product page delivery note", () => {
  it("states the charge and the free-delivery amount", () => {
    expect(deliveryNoteLines(SAMPLE_DELIVERY, undefined)).toEqual({
      title: "Delivery: ₹49 per order",
      detail: "Free on orders of ₹999 or more (after coupon discounts).",
      extra: null,
    });
    expect(deliveryNoteLines({ ...SAMPLE_DELIVERY, freeAfterCoupon: false, label: "Home delivery" }, "Ships in 2 days")).toEqual({
      title: "Home delivery: ₹49 per order",
      detail: "Free on orders of ₹999 or more.",
      extra: "Ships in 2 days",
    });
  });

  it("shows only the section's own note when the shop doesn't charge for delivery", () => {
    expect(deliveryNoteLines({ ...SAMPLE_DELIVERY, enabled: false }, "  ")).toBeNull();
    expect(deliveryNoteLines(null, "Free delivery across Kerala")).toEqual({
      title: "Free delivery across Kerala",
      detail: null,
      extra: null,
    });
  });
});

describe("product page delivery note by zone", () => {
  const zone = (name: string, feePaise: number, freeAbovePaise: number | null = null) => ({
    name,
    pincodes: [],
    pincodePrefixes: ["68"],
    states: [],
    feePaise,
    freeAbovePaise,
  });
  const zoned = { ...SAMPLE_DELIVERY, mode: "zones" as const, flatFeePaise: 9900, deliverOutsideZones: true };

  it("gives the range of charges", () => {
    expect(deliveryNoteLines({ ...zoned, zones: [zone("Kochi", 2900), zone("Kerala", 5900)] }, undefined)).toEqual({
      title: "Delivery: ₹29 to ₹99, depending on your PIN code",
      detail: "Free on orders of ₹999 or more (after coupon discounts).",
      extra: null,
    });
    expect(deliveryNoteLines({ ...zoned, deliverOutsideZones: false, zones: [zone("Kochi", 0), zone("Kerala", 5900, 50_000)] }, undefined)).toEqual({
      title: "Delivery: free to ₹59, depending on your PIN code",
      detail: "Free on bigger orders; the amount depends on your area. We deliver to selected areas only.",
      extra: null,
    });
  });

  it("says free when every zone is free", () => {
    expect(deliveryNoteLines({ ...zoned, deliverOutsideZones: false, zones: [zone("Kochi", 0)] }, undefined)?.title).toBe("Free delivery");
  });
});

describe("product page delivery note by distance", () => {
  it("gives the band range and the delivery limit", () => {
    const distance = {
      ...SAMPLE_DELIVERY,
      mode: "distance" as const,
      maxDistanceKm: null,
      distancePricing: { kind: "bands" as const, bands: [{ uptoKm: 3, feePaise: 2000 }, { uptoKm: 10, feePaise: 7000 }] },
    };
    expect(deliveryNoteLines(distance, undefined)).toEqual({
      title: "Delivery: ₹20 to ₹70, depending on distance",
      detail: "We deliver within 10 km. Free on orders of ₹999 or more (after coupon discounts).",
      extra: null,
    });
    expect(
      deliveryNoteLines({ ...distance, freeAbovePaise: null, maxDistanceKm: 15, distancePricing: { kind: "perKm", baseKm: 2, basePaise: 2000, perKmPaise: 800 } }, undefined),
    ).toEqual({ title: "Delivery: from ₹20, plus ₹8 per km after 2 km", detail: "We deliver within 15 km.", extra: null });
  });
});
