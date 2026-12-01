import { describe, expect, it } from "vitest";
import { distanceDraftOf, distanceFeePaise, distanceInputOf, roadKm } from "./delivery-distance.ts";

const saved = {
  originLat: 9.967,
  originLng: 76.2858,
  locationMethod: "pincode" as const,
  roadFactor: 1.3,
  maxDistanceKm: 12,
  distancePricing: { kind: "bands" as const, bands: [{ uptoKm: 3, feePaise: 2000 }, { uptoKm: 10, feePaise: 7000 }] },
};

describe("distance delivery form", () => {
  it("round-trips saved settings", () => {
    expect(distanceInputOf(distanceDraftOf(saved))).toEqual(saved);
  });

  it("needs the shop's location and sensible bands", () => {
    expect(distanceInputOf(distanceDraftOf({ ...saved, originLat: null }))).toMatch(/shop's location/);
    const draft = distanceDraftOf(saved);
    expect(distanceInputOf({ ...draft, bands: [{ ...draft.bands[0], uptoKm: "" }] })).toBe("Band 1: enter the km it goes up to.");
    expect(distanceInputOf({ ...draft, bands: [] })).toBe("Add at least one distance band.");
    expect(distanceInputOf({ ...draft, roadFactor: "5" })).toMatch(/road factor/);
  });

  it("prices like the backend", () => {
    const shop = { lat: 9.967, lng: 76.2858 };
    expect(roadKm(shop, { lat: 9.9688, lng: 76.2981 }, 1.3)).toBe(1.8);
    expect(roadKm(shop, { lat: 10.0261, lng: 76.3125 }, 1.3)).toBe(9.4);
    const input = distanceInputOf(distanceDraftOf(saved));
    if (typeof input === "string") throw new Error(input);
    expect(distanceFeePaise(input, 1.8)).toBe(2000);
    expect(distanceFeePaise(input, 9.4)).toBe(7000);
    expect(distanceFeePaise(input, 10.5)).toBeNull();
    const perKm = { ...input, distancePricing: { kind: "perKm" as const, baseKm: 2, basePaise: 2000, perKmPaise: 800 } };
    expect(distanceFeePaise(perKm, 9.4)).toBe(2000 + 8 * 800);
    expect(distanceFeePaise(perKm, 12.5)).toBeNull();
  });
});
