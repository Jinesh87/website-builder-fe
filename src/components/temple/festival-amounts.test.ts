import { describe, expect, it } from "vitest";
import type { ShopOptionSet, ShopProduct } from "../../api/shop.ts";
import { amountsOf, amountsProblem, buttonText, newSponsorship, parseAmounts, splitButton, typeSponsor, unlinkedAmounts, withAmounts } from "./festival-amounts.ts";

function product(set: Partial<ShopOptionSet>, more: Partial<ShopProduct> = {}): ShopProduct {
  return {
    id: "p1", name: "Navaratri sponsorship", slug: "n", description: "Nine nights", categoryId: "c1", categoryName: "Festival sevas",
    listed: true, gstPercent: null, priceIncludesGst: null, returnsEnabled: false, needsDelivery: false, repeatBooking: true,
    returnDays: null, images: [], variants: [], updatedAt: "",
    optionSets: [{ pricePaise: 250100, costPaise: 0, options: [], ...set }],
    ...more,
  } as unknown as ShopProduct;
}
const three = { pricePaise: 50100, options: [{ name: "Amount", values: ["₹501", "₹1,001"] }], overrides: [{ key: "₹1,001", pricePaise: 100100 }] };

describe("festival sponsorship amounts", () => {
  it("reads a single price and an Amount option", () => {
    expect(amountsOf(product({}))).toEqual(["2501"]);
    expect(amountsOf(product(three))).toEqual(["501", "1001"]);
  });

  it("leaves products with other choices to Shop → Products", () => {
    expect(amountsOf(product({ options: [{ name: "Birth star", values: ["Rohini"] }] }))).toBeNull();
    expect(amountsOf(product({ options: [{ name: "Amount", values: ["Annadanam", "₹501"] }] }))).toBeNull();
    expect(amountsOf(product({ options: [{ name: "Amount", values: ["₹501"] }, { name: "Size", values: ["S"] }] }))).toBeNull();
  });

  it("turns one price into several, keeping the rest of the product", () => {
    const input = withAmounts(product({}), ["501", "1,001", "2501"]);
    expect(input).toMatchObject({ name: "Navaratri sponsorship", description: "Nine nights", categoryId: "c1", repeatBooking: true, needsDelivery: false, gstPercent: null });
    expect(input.optionSets).toEqual([
      {
        pricePaise: 50100, costPaise: 0, options: [{ name: "Amount", values: ["₹501", "₹1,001", "₹2,501"] }],
        overrides: [{ key: "₹1,001", pricePaise: 100100 }, { key: "₹2,501", pricePaise: 250100 }],
      },
    ]);
  });

  it("adds, changes and removes amounts, and goes back to one price", () => {
    expect(withAmounts(product(three), ["1001", "5001.50"]).optionSets[0]).toMatchObject({
      pricePaise: 100100, options: [{ values: ["₹1,001", "₹5,001.50"] }], overrides: [{ key: "₹5,001.50", pricePaise: 500150 }],
    });
    expect(withAmounts(product(three), ["1001"]).optionSets).toEqual([{ pricePaise: 100100, costPaise: 0, options: [] }]);
  });

  it("keeps the wording of an amount that stays, and copes with no base price", () => {
    const old = product({ pricePaise: 50100, costPaise: null, options: [{ name: "Amount", values: ["Rs 501"] }] });
    expect(withAmounts(old, ["501", "1001"]).optionSets[0]).toMatchObject({ costPaise: 0, options: [{ values: ["Rs 501", "₹1,001"] }] });
  });

  it("reads all the amounts from one line", () => {
    const three = ["101", "2001", "5001"];
    for (const text of ["101, 2001, 5001", "101,2001,5001", "101 2001 5001", "₹101, ₹2,001, ₹5,001", "101,2,001,5,001", "101, 2001, 5001,"]) expect(parseAmounts(text)).toEqual(three);
    expect(parseAmounts("101,501,1001")).toEqual(["101", "501", "1001"]);
    expect(parseAmounts("1,00,001, 99.50")).toEqual(["100001", "99.50"]);
    expect(amountsProblem(parseAmounts("101, abc"))).toMatch(/rupees/);
    expect(amountsProblem(parseAmounts(""))).toMatch(/rupees/);
    expect(amountsProblem(parseAmounts("-101"))).toMatch(/rupees/);
  });

  it("reads the button's words and the amounts from one box", () => {
    expect(splitButton("Sponsor ₹2,500")).toEqual({ words: "Sponsor", amounts: "₹2,500" });
    expect(splitButton("Sponsor 101, 2001, 5001")).toEqual({ words: "Sponsor", amounts: "101, 2001, 5001" });
    expect(splitButton("Sponsors Rs. 501")).toEqual({ words: "Sponsors", amounts: "Rs. 501" });
    expect(splitButton("Day 1 lamp ₹501")).toEqual({ words: "Day 1 lamp", amounts: "₹501" });
    expect(splitButton("101, 2001")).toEqual({ words: "", amounts: "101, 2001" });
    expect(splitButton("Sponsors")).toEqual({ words: "Sponsors", amounts: "" });
  });

  it("shows the price on the button only when there is one amount", () => {
    expect(buttonText("Sponsor", ["2500"])).toBe("Sponsor ₹2,500");
    expect(buttonText("Sponsor", ["101", "2001"])).toBe("Sponsor");
    expect(buttonText("", ["501"])).toBe("Sponsor ₹501");
  });

  it("refuses blank, zero and repeated amounts", () => {
    expect(amountsProblem(["501", ""])).toMatch(/rupees/);
    expect(amountsProblem(["0"])).toMatch(/rupees/);
    expect(amountsProblem(["1001", "1,001"])).toMatch(/same/);
    expect(amountsProblem(["501", "1001"])).toBeNull();
  });

  it("makes a sponsorship from the amounts typed on a festival that has none", () => {
    expect(unlinkedAmounts({ button: "Sponsor 101, 250, 1001" })).toEqual(["101", "250", "1001"]);
    expect(unlinkedAmounts({ product: "", button: "Sponsor" })).toBeNull();
    expect(unlinkedAmounts({ product: "Vishu sponsorship", button: "Sponsor 101" })).toBeNull();
    const input = newSponsorship("Maha Nivedhyam sponsorship", "c1", ["101", "250", "1001"]);
    expect(input).toMatchObject({ name: "Maha Nivedhyam sponsorship", categoryId: "c1", listed: true, needsDelivery: false, returnsEnabled: false });
    expect(input.optionSets).toMatchObject([{ pricePaise: 10100, costPaise: 0, options: [{ name: "Amount", values: ["₹101", "₹250", "₹1,001"] }] }]);
    expect(newSponsorship("Onam sponsorship", "c1", ["251"]).optionSets).toMatchObject([{ pricePaise: 25100, options: [] }]);
  });

  describe("festivals on one sponsorship", () => {
    const shared = "Maha Nivedhyam sponsorship";
    const list = ["Maha Nivedhyam", "Vishu", "Onam"].map((name) => ({ name, product: shared, button: "Sponsor" }));
    const type = (index: number, typed: string, festivals = list) => typeSponsor(festivals, index, typed, "501, 1001", (f) => f.name !== "Past");

    it("gives only the festival typed in new amounts", () => {
      const { festivals, amounts } = type(1, "Sponsor 101, 251");
      expect(amounts).toBeUndefined();
      expect(festivals).toEqual([list[0], { name: "Vishu", product: "", button: "Sponsor 101, 251" }, list[2]]);
      expect(unlinkedAmounts(festivals[1]!)).toEqual(["101", "251"]);
    });

    it("lets the festival it is named after keep it, and the others keep their amounts", () => {
      const { festivals, amounts } = type(0, "Sponsor 51, 101");
      expect(amounts).toBe("51, 101");
      expect(festivals[0]).toEqual({ name: "Maha Nivedhyam", product: shared, button: "Sponsor" });
      expect(festivals.slice(1).map(unlinkedAmounts)).toEqual([["501", "1001"], ["501", "1001"]]);
    });

    it("changes the sponsorship itself when no other festival on the site uses it", () => {
      const alone = [{ ...list[1]! }, { ...list[2]!, button: "" }, { ...list[2]!, name: "Past" }];
      const { festivals, amounts } = type(0, "Sponsor 101", alone);
      expect(amounts).toBe("101");
      expect(festivals).toEqual([{ name: "Vishu", product: shared, button: "Sponsor ₹101" }, alone[1], alone[2]]);
      expect(type(1, "", list)).toEqual({ festivals: [list[0], { ...list[1], button: "" }, list[2]], amounts: null });
    });
  });
});
