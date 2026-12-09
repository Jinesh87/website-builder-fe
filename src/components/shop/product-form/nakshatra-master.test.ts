import { describe, expect, it } from "vitest";
import { BIRTH_STAR_OPTION, NAKSHATRAS, isBirthStarOption, withBirthStar } from "./nakshatra-master.ts";
import { blankOption } from "./product-draft.ts";

describe("nakshatra master", () => {
  it("has the 27 birth stars, each a valid option value", () => {
    expect(NAKSHATRAS).toHaveLength(27);
    expect(new Set(NAKSHATRAS.map((star) => star.toLowerCase())).size).toBe(27);
    expect(NAKSHATRAS.every((star) => star.length <= 40)).toBe(true);
  });

  it("fills the empty option row instead of adding another", () => {
    const empty = blankOption();
    const options = withBirthStar([empty]);
    expect(options).toHaveLength(1);
    expect(options[0]).toMatchObject({ key: empty.key, name: BIRTH_STAR_OPTION, values: [...NAKSHATRAS] });
  });

  it("adds a new option next to options already filled in", () => {
    const size = { ...blankOption(), name: "Size", values: ["Small", "Large"] };
    const options = withBirthStar([size]);
    expect(options).toHaveLength(2);
    expect(options[0]).toBe(size);
    expect(isBirthStarOption(options[1]!)).toBe(true);
  });

  it("recognises a birth-star option typed by hand", () => {
    expect(isBirthStarOption({ ...blankOption(), name: "Nakshathram" })).toBe(true);
    expect(isBirthStarOption({ ...blankOption(), name: "Colour" })).toBe(false);
  });
});
