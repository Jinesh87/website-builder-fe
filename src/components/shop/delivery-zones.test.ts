import { describe, expect, it } from "vitest";
import { emptyZoneDraft, parsePins, zoneDraftOf, zonesOf } from "./delivery-zones.ts";

describe("delivery zone drafts", () => {
  it("splits exact PIN codes from PIN beginnings", () => {
    expect(parsePins("682001, 682016 6820*; 683")).toEqual({
      pincodes: ["682001", "682016"],
      pincodePrefixes: ["6820", "683"],
    });
    expect(parsePins("68200a")).toMatch(/isn't a PIN code/);
    expect(parsePins("6820011")).toMatch(/isn't a PIN code/);
  });

  it("round-trips a saved zone through the form", () => {
    const zone = {
      name: "Kochi",
      pincodes: ["682001"],
      pincodePrefixes: ["6820"],
      states: ["Kerala"],
      feePaise: 2900,
      freeAbovePaise: 49_900,
      active: true,
    };
    expect(zonesOf([zoneDraftOf(zone)])).toEqual([zone]);
  });

  it("names the zone that has a problem", () => {
    expect(zonesOf([{ ...emptyZoneDraft(), name: "" }])).toBe("Zone 1 needs a name.");
    expect(zonesOf([{ ...emptyZoneDraft(), name: "Goa" }])).toBe('Zone "Goa" needs at least one PIN code or state.');
    expect(zonesOf([{ ...emptyZoneDraft(), name: "Goa", states: ["Goa"], fee: "-5" }])).toMatch(/^Zone "Goa": enter the delivery charge/);
    expect(zonesOf([{ ...emptyZoneDraft(), name: "Goa", states: ["Goa"], fee: "" }])).toEqual([
      expect.objectContaining({ name: "Goa", feePaise: 0, freeAbovePaise: null }),
    ]);
  });
});
