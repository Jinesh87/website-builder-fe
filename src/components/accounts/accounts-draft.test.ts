import { describe, expect, it } from "vitest";
import { formatDay, payablePaise, purchaseLinePaise, readDiscount, rupeeText, wholeUnits } from "./accounts-draft.ts";

describe("accounts draft numbers", () => {
  it("reads whole units only", () => {
    expect(wholeUnits(" 12 ")).toBe(12);
    for (const bad of ["", "0", "-1", "1.5", "two"]) expect(wholeUnits(bad)).toBeNull();
  });

  it("writes paise back as rupees", () => {
    expect([rupeeText(1050), rupeeText(1000), rupeeText(0), rupeeText(null)]).toEqual(["10.50", "10", "0", ""]);
  });

  it("adds GST only when the price leaves it out", () => {
    expect(payablePaise(10_000, { gstPercent: 18, priceIncludesGst: false })).toBe(11_800);
    expect(payablePaise(10_000, { gstPercent: 18, priceIncludesGst: true })).toBe(10_000);
    expect(purchaseLinePaise(3, 10_050, 18)).toBe(35_577);
  });

  it("reads a discount in rupees or percent and refuses too much", () => {
    expect(readDiscount({ type: "amount", text: "20" }, 5_000)).toEqual({ discount: { type: "amount", value: 2_000 }, paise: 2_000, error: null });
    expect(readDiscount({ type: "percent", text: "12.5" }, 8_000).paise).toBe(1_000);
    expect(readDiscount({ type: "amount", text: "51" }, 5_000).error).toBe("More than the total");
    expect(readDiscount({ type: "percent", text: "101" }, 5_000).error).toBe("At most 100%");
    expect(readDiscount({ type: "amount", text: "abc" }, 5_000).error).toBe("Enter a number");
    expect(readDiscount({ type: "amount", text: "" }, 5_000).discount).toBeNull();
  });

  it("keeps the calendar day", () => {
    expect(formatDay("2026-12-01")).toBe("1 Dec 2026");
  });
});
