import { describe, expect, it } from "vitest";
import { DESIGN_PALETTE_CSS, PRESET_PALETTES, paletteShades, paletteVars } from "./design-palettes.ts";

describe("design palettes", () => {
  it("the original colours set nothing", () => {
    expect(paletteVars(undefined, undefined)).toEqual({});
    expect(paletteVars("custom", { main: "#123456" })).toEqual({});
    expect(paletteVars("custom", { main: "red", accent: "#ffffff" })).toEqual({});
  });

  it("every ready-made scheme and the owner's own colours give all the shades", () => {
    for (const name of Object.keys(PRESET_PALETTES)) expect(Object.keys(paletteVars(name, undefined))).toHaveLength(13);
    const own = paletteVars("custom", { main: "#7a1526", accent: "#d6a23c" });
    expect(own["--wbp-primary"]).toBe("#7a1526");
    expect(own["--wbp-paper"]).toBe("#ffffff");
  });

  it("keeps text readable: light main colour gets dark button text, a pale highlight is darkened", () => {
    expect(paletteShades({ main: "#f5e27a", accent: "#000000" }).onPrimary).toBe("#111111");
    expect(paletteShades({ main: "#1f6fb2", accent: "#fff2a8" }).accent).not.toBe("#fff2a8");
  });

  it("the rules only read the values, so one set serves every scheme", () => {
    expect(DESIGN_PALETTE_CSS).toContain('.wb-site[data-wb-palette]');
    expect(DESIGN_PALETTE_CSS).not.toMatch(/#1f6fb2/);
  });
});
