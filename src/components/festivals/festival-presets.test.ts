import { describe, expect, it } from "vitest";
import { nextDates, presetFor } from "./festival-presets.ts";

describe("nextDates", () => {
  it("gives this year's Christmas before it ends", () => {
    expect(nextDates(presetFor("christmas"), new Date("2026-12-18T06:00:00Z"))).toEqual({ startDate: "2026-12-23", endDate: "2026-12-26" });
  });

  it("moves to next year once it has ended", () => {
    expect(nextDates(presetFor("christmas"), new Date("2026-12-27T06:00:00Z"))).toEqual({ startDate: "2027-12-23", endDate: "2027-12-26" });
  });

  it("keeps a New Year window that crosses the year end", () => {
    expect(nextDates(presetFor("new-year"), new Date("2027-01-01T06:00:00Z"))).toEqual({ startDate: "2026-12-31", endDate: "2027-01-02" });
  });

  it("has no fixed dates for festivals that move each year", () => {
    expect(nextDates(presetFor("onam"))).toBeNull();
  });

  it("falls back to the custom preset", () => {
    expect(presetFor("unknown").occasion).toBe("custom");
  });
});
