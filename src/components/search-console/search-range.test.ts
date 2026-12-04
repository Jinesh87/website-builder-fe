import { describe, expect, it } from "vitest";
import { formatCtr, formatPosition, headline, presetRange } from "./search-range.ts";

describe("search console helpers", () => {
  it("preset ranges end today and cover the right number of days", () => {
    expect(presetRange(7, new Date("2026-12-04T10:00:00Z"))).toEqual({ from: "2026-11-28", to: "2026-12-04" });
    expect(presetRange(28, new Date("2026-03-01T00:00:00Z"))).toEqual({ from: "2026-02-02", to: "2026-03-01" });
  });

  it("formats CTR as a percent and hides position when there were no impressions", () => {
    expect(formatCtr(0.0456)).toBe("4.6%");
    expect(formatPosition(7.25)).toBe("7.3");
    expect(formatPosition(0)).toBe("–");
  });

  it("headline has clicks, impressions, CTR and position", () => {
    const stats = headline({ clicks: 1234, impressions: 56789, ctr: 0.0217, position: 12.4 });
    expect(stats.map((stat) => stat.value)).toEqual(["1,234", "56,789", "2.2%", "12.4"]);
  });
});
