/**
 * Colour schemes a design can switch to without touching its content (theme.designPalette).
 * Temple Connect only for now: a scheme recolours the temple design's own colours (the CSS variables each block
 * declares, plus the few fixed colours in it) and the theme colours used by the shop pages. Unset = the original
 * maroon & gold, so switching back is exact. "custom" = the owner's own main + highlight colour (theme.designColors);
 * every other shade is worked out from those two. SiteFrame puts data-wb-palette and the --wbp-* values on the
 * site root; the CSS below only reads those values, so one set of rules serves every scheme.
 */
export const DESIGN_PALETTES = ["light-blue", "green", "saffron", "royal-blue", "purple", "teal", "custom"] as const;
export type DesignPalette = (typeof DESIGN_PALETTES)[number];
export type DesignColors = { main: string; accent: string };

export const isDesignPalette = (value: unknown): value is DesignPalette => DESIGN_PALETTES.includes(value as DesignPalette);

/** Temple Connect header html carries this mark; the colour choice is offered only there. */
export const TEMPLE_DESIGN_MARK = "data-wb-schedule-darshan";

type Shades = Record<"primary" | "deep" | "bg" | "paper" | "ink" | "muted" | "accent" | "onDark" | "onPrimary" | "line" | "ivory" | "soft" | "tile", string>;

/** Ready-made schemes: label + main and highlight colour (shown in the editor). */
export const PRESET_PALETTES: Record<Exclude<DesignPalette, "custom">, { label: string } & DesignColors> = {
  "light-blue": { label: "Light blue", main: "#1f6fb2", accent: "#8fd0f2" },
  green: { label: "Temple green", main: "#1f6b3a", accent: "#d6a23c" },
  saffron: { label: "Saffron", main: "#b4471a", accent: "#f2b134" },
  "royal-blue": { label: "Royal blue & gold", main: "#1d3a8a", accent: "#e0b44c" },
  purple: { label: "Purple", main: "#5b2a86", accent: "#e6b8f0" },
  teal: { label: "Teal", main: "#0f6b6b", accent: "#f0c36a" },
};

const HEX = /^#[0-9a-f]{6}$/i;
export const isHexColour = (value: unknown): value is string => typeof value === "string" && HEX.test(value);

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const hex = (c: number[]) => `#${c.map((n) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, "0")).join("")}`;
/** `a` moved towards `b` by `t` (0 = a, 1 = b). */
const mix = (a: string, b: string, t: number) => hex(rgb(a).map((n, i) => n + (rgb(b)[i]! - n) * t));
const light = (c: string) => {
  const [r, g, b] = rgb(c).map((n) => n / 255);
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b! > 0.55;
};

/** Every shade the design needs, from a main colour and a highlight colour. */
export function paletteShades({ main, accent }: DesignColors): Shades {
  return {
    primary: main,
    deep: mix(main, "#000000", 0.22),
    bg: mix(main, "#ffffff", 0.95),
    paper: "#ffffff",
    ink: mix(main, "#0b0b0b", 0.82),
    muted: mix(mix(main, "#0b0b0b", 0.6), "#ffffff", 0.3),
    // The highlight shows on light backgrounds (eyebrows, small labels): kept dark enough to read.
    accent: light(accent) ? mix(accent, main, 0.55) : accent,
    // Text on the dark footer and dark bands.
    onDark: mix(accent, "#ffffff", 0.45),
    onPrimary: light(main) ? "#111111" : "#ffffff",
    line: mix(main, "#ffffff", 0.84),
    ivory: mix(main, "#ffffff", 0.97),
    soft: mix(main, "#ffffff", 0.88),
    tile: mix(main, "#ffffff", 0.91),
  };
}

/** The scheme's main + highlight colour, or null for the original colours / an unknown or incomplete choice. */
export function paletteColors(palette: unknown, custom: Partial<DesignColors> | undefined): DesignColors | null {
  if (!isDesignPalette(palette)) return null;
  if (palette !== "custom") return PRESET_PALETTES[palette];
  return isHexColour(custom?.main) && isHexColour(custom?.accent) ? { main: custom.main, accent: custom.accent } : null;
}

/** The --wbp-* values for the site root (empty for the original colours). */
export function paletteVars(palette: unknown, custom: Partial<DesignColors> | undefined): Record<string, string> {
  const colors = paletteColors(palette, custom);
  if (!colors) return {};
  return Object.fromEntries(Object.entries(paletteShades(colors)).map(([k, v]) => [`--wbp-${k}`, v]));
}

const v = (name: keyof Shades) => `var(--wbp-${name})`;
const root = `.wb-site[data-wb-palette]`;
const block = `${root} .wb-imported-html`;

export const DESIGN_PALETTE_CSS = `
/* Temple Connect · colour schemes (theme.designPalette; values on the site root as --wbp-*) */
${root}{--wb-primary:${v("primary")} !important;--wb-on-primary:${v("onPrimary")} !important;--wb-bg:${v("bg")} !important;--wb-surface:${v("paper")} !important;--wb-text:${v("ink")} !important;--wb-muted:${v("muted")} !important}
${block}{--bg:${v("bg")} !important;--paper:${v("paper")} !important;--ink:${v("ink")} !important;--muted:${v("muted")} !important;--maroon:${v("primary")} !important;--mbg:${v("deep")} !important;--gold:${v("accent")} !important;--goldf:${v("onDark")} !important;--line:${v("line")} !important;--ivory:${v("ivory")} !important}
${block} .btn{border-color:${v("primary")};background:${v("primary")};color:${v("onPrimary")}}
${block} .btn:hover{background:${v("deep")}}
${block} footer a,${block} footer h3,${block} .count .days,${block} .ev .d b{color:${v("onDark")}}
${block} .hero{background:linear-gradient(180deg,${v("soft")},var(--bg))}
${block} .prod .art{background:${v("tile")}}
${block} [style*="#f3ead7"]{background:${v("soft")} !important}
${block} [style*="#f1cf7e"]{color:${v("onDark")} !important}
`;
