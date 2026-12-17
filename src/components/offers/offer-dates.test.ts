import { describe, expect, it } from "vitest";
import { defaultWindow, formatWhen, fromNow, istParts, istToIso } from "./offer-dates.ts";

describe("offer dates (India time)", () => {
  it("turns an Indian date and time into the right instant and back", () => {
    const iso = istToIso("2026-12-15", "09:30");
    expect(iso).toBe("2026-12-15T04:00:00.000Z");
    expect(istParts(iso!)).toEqual({ date: "2026-12-15", time: "09:30" });
  });

  it("rejects missing or malformed parts", () => {
    expect(istToIso("", "09:30")).toBeNull();
    expect(istToIso("2026-12-15", "9:3")).toBeNull();
  });

  it("formats a readable time", () => {
    expect(formatWhen("2026-12-15T09:00:00.000Z")).toMatch(/15 Dec 2026.*2:30 pm/);
  });

  it("says how far away a time is", () => {
    const now = Date.parse("2026-12-15T00:00:00Z");
    expect(fromNow("2026-12-18T00:00:00Z", now)).toBe("in 3 days");
    expect(fromNow("2026-12-15T05:00:00Z", now)).toBe("in 5 hours");
    expect(fromNow("2026-12-15T00:20:00Z", now)).toBe("in 20 minutes");
    expect(fromNow("2026-12-14T00:00:00Z", now)).toBe("now");
  });

  it("starts new offers on a whole or half hour in India and runs them a week", () => {
    const { start, end } = defaultWindow(new Date("2026-12-15T04:07:00Z")); // 9:37 am IST
    expect(start).toEqual({ date: "2026-12-15", time: "10:00" });
    expect(end).toEqual({ date: "2026-12-22", time: "10:00" });
  });
});
