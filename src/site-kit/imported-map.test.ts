// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { applyImportedHtmlEdits } from "./sections/ImportedHtmlSection.tsx";
import { entryKey, readImportedOutline } from "./imported-html-structure.ts";
import { clearImportedMap, readImportedMap, readMapPlace, setImportedMap } from "./imported-map.ts";
import type { ImportedHtmlData } from "./types.ts";

const block = (scope = "wbi-75dc34f9be23"): ImportedHtmlData => ({
  html: `<div><img class="map" src="/map.svg" alt="Map to the temple" data-wb-media-key="m0"><p data-wb-text-id="t0">Map placeholder — embed the temple's Google Maps location when deploying.</p><h3 data-wb-text-id="t1">How to reach</h3></div>`,
  css: "",
  scope,
  texts: [{ id: "t0", label: "Paragraph", value: "Map placeholder — embed the temple's Google Maps location when deploying." }, { id: "t1", label: "Subheading", value: "How to reach" }],
  mediaSlots: [{ key: "m0", kind: "image", url: "/map.svg", alt: "Map to the temple" }],
});

describe("temple map", () => {
  it("offers a location only for the temple's own map", () => {
    expect(readImportedMap(block(), "m0")).toBe("");
    expect(readImportedMap(block("wbi-other"), "m0")).toBeNull();
    expect(readImportedMap(block(), "m1")).toBeNull();
  });

  it("swaps the picture for a live map, keeps it editable and drops the sample note", () => {
    const next = setImportedMap(block(), "m0", { place: 'Devi "Temple" & Kavu, Aluva' });
    expect(readImportedMap(next, "m0")).toBe('Devi "Temple" & Kavu, Aluva');
    expect(next.html).toContain("https://www.google.com/maps?q=Devi%20%22Temple%22%20%26%20Kavu%2C%20Aluva");
    expect(next.html).not.toContain("Map placeholder");
    expect(next.texts!.map((text) => text.id)).toEqual(["t1"]);
    expect(readImportedOutline(next).main.map(entryKey)).toEqual(["media:m0", "text:t1"]);
    // Editing other words later must not touch the map.
    expect(applyImportedHtmlEdits(next.html, next.texts, next.mediaSlots)).toBe(next.html);
  });

  it("changes the place, and puts the picture back", () => {
    const moved = setImportedMap(setImportedMap(block(), "m0", { place: "Aluva" }), "m0", { place: "10.1,76.2" });
    expect(readImportedMap(moved, "m0")).toBe("10.1,76.2");
    expect(moved.html.match(/<iframe/g)).toHaveLength(1);
    const back = clearImportedMap(moved, "m0");
    expect(back.html).toContain('src="/map.svg"');
    expect(readImportedMap(back, "m0")).toBe("");
  });

  it("keeps a caption the temple wrote itself", () => {
    const own = block();
    own.html = own.html.replace(/Map placeholder[^<]*/, "Parking behind the temple");
    expect(setImportedMap(own, "m0", { place: "Aluva" }).html).toContain("Parking behind the temple");
  });
});

describe("map place", () => {
  it.each([
    ["Kokkaranikavu Temple, Kerala", "Kokkaranikavu Temple, Kerala"],
    ["10.5945, 76.0394", "10.5945, 76.0394"],
    ["https://www.google.com/maps/place/Sree+Temple/@10.1,76.2,17z/data=!4m2!3m1!8m2!3d10.12345!4d76.54321!16s", "10.12345,76.54321"],
    ["https://www.google.com/maps/place/Sree+Temple,+Aluva/", "Sree Temple, Aluva"],
    ["https://maps.google.com/?q=Sree+Temple", "Sree Temple"],
    ["https://www.google.co.in/maps/@10.1,76.2,17z", "10.1,76.2"],
    ['<iframe src="https://www.google.com/maps/embed?pb=!1m18!2d76.5!3d10.2!2m3!1f0!3m3!1m2!1s0x3b0:0x1!2sSree%20Temple!5e0" width="600"></iframe>', "Sree Temple"],
  ])("reads %s", (input, place) => expect(readMapPlace(input)).toMatchObject({ place }));

  it("keeps the exact place of a full link", () => {
    const found = readMapPlace("https://www.google.com/maps/place/Sree+Temple/@10.1,76.2,17z/data=!3m1!4b1!4m6!3m5!1s0x3ba7:0x6f7a!8m2!3d10.12345!4d76.54321");
    expect(found).toMatchObject({ place: "Sree Temple" });
    const src = (found as { src: string }).src;
    expect(src).toContain("!2d76.54321!3d10.12345");
    expect(src).toContain("!1s0x3ba7%3A0x6f7a!2sSree%20Temple");
    expect(setImportedMap(block(), "m0", found as { place: string; src: string }).html).toContain(src);
  });

  it("sends share links to the server and refuses other sites", () => {
    expect(readMapPlace("maps.app.goo.gl/abc")).toEqual({ shortLink: "https://maps.app.goo.gl/abc" });
    expect(readMapPlace("https://example.com/map")).toHaveProperty("error");
    expect(readMapPlace("https://www.google.com/maps")).toHaveProperty("error");
    expect(readMapPlace("  ")).toHaveProperty("error");
  });
});
