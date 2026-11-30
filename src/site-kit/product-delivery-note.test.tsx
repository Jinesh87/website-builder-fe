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
