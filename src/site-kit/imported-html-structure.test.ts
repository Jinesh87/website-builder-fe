// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import {
  applyElementStyle,
  applyTextLink,
  canLinkText,
  normalizeTextHref,
  readImportedOutline,
  readTextLink,
  readElementStyle,
  isLogoImage,
  duplicateImportedElement,
  duplicateImportedItem,
  moveImportedItem,
  readImportedGroups,
  removeImportedElement,
  removeImportedItem,
} from "./imported-html-structure.ts";
import { applyImportedHtmlEdits } from "./sections/ImportedHtmlSection.tsx";
import type { ImportedHtmlData } from "./types.ts";

const data: ImportedHtmlData = {
  html: `<section><h2 data-wb-text-id="t0">Products</h2><p class="lead" data-wb-text-id="t1">Strong boards.</p>
    <div class="grid">
      <article class="card" id="c1"><img src="/a.jpg" alt="A" data-wb-media-key="m0"><h3 data-wb-text-id="t2">Plywood</h3><a class="btn" href="/products" data-wb-text-id="t3">More</a></article>
      <article class="card"><img src="/b.jpg" alt="B" data-wb-media-key="m1"><h3 data-wb-text-id="t4">Doors</h3><a class="btn" href="/doors" data-wb-text-id="t5">More</a></article>
    </div></section>`,
  texts: [
    { id: "t0", label: "Heading", value: "Products" },
    { id: "t1", label: "Paragraph", value: "Strong boards." },
    { id: "t2", label: "Subheading", value: "Plywood" },
    { id: "t3", label: "Link", value: "More" },
    { id: "t4", label: "Subheading", value: "Doors" },
    { id: "t5", label: "Link", value: "More" },
  ],
  mediaSlots: [
    { key: "m0", kind: "image", url: "/a.jpg", alt: "A" },
    { key: "m1", kind: "image", url: "/b.jpg", alt: "B" },
  ],
};

describe("structural edits on imported blocks", () => {
  it("finds the repeated cards", () => {
    const groups = readImportedGroups(data.html);
    expect(groups).toHaveLength(1);
    expect(groups[0]!.label).toBe("2 items: Plywood More, Doors More");
  });

  it("adds a card as a copy with its own editable text and image", () => {
    const next = duplicateImportedItem(data, 0, 0);
    expect(readImportedGroups(next.html)[0]!.items).toHaveLength(3);
    expect(next.texts!.map((t) => t.id)).toEqual(["t0", "t1", "t2", "t3", "t6", "t7", "t4", "t5"]);
    expect(next.mediaSlots!.map((m) => m.key)).toEqual(["m0", "m2", "m1"]);
    expect(next.html).not.toMatch(/id="c1"[\s\S]*id="c1"/); // element ids stay unique
    // Editing the copy changes only the copy.
    const edited = applyImportedHtmlEdits(next.html, [{ id: "t6", value: "Waterproof" }], undefined);
    expect(edited.match(/>Plywood</g)).toHaveLength(1);
    expect(edited).toContain(">Waterproof<");
  });

  it("removes and reorders cards, but never the last one", () => {
    const removed = removeImportedItem(data, 0, 0);
    expect(removed.html).not.toContain("Plywood");
    expect(removed.texts!.map((t) => t.id)).toEqual(["t0", "t1", "t4", "t5"]);
    expect(removed.mediaSlots!.map((m) => m.key)).toEqual(["m1"]);
    expect(removeImportedItem(removed, 0, 0)).toBe(removed);

    const moved = moveImportedItem(data, 0, 1, -1);
    expect(moved.html.indexOf("Doors")).toBeLessThan(moved.html.indexOf("Plywood"));
    expect(moved.texts!.map((t) => t.id)).toEqual(["t0", "t1", "t4", "t5", "t2", "t3"]);
  });

  it("adds or removes a single paragraph, button or image", () => {
    const more = duplicateImportedElement(data, { kind: "text", id: "t1" });
    expect(more.html.match(/class="lead"/g)).toHaveLength(2);
    expect(more.texts![2]).toEqual({ id: "t6", label: "Paragraph", value: "Strong boards." });

    const withButton = duplicateImportedElement(data, { kind: "link", index: 1 });
    expect(withButton.html.match(/href="\/doors"/g)).toHaveLength(2);

    const noImage = removeImportedElement(data, { kind: "media", key: "m0" });
    expect(noImage.html).not.toContain("/a.jpg");
    expect(noImage.mediaSlots!.map((m) => m.key)).toEqual(["m1"]);
  });
});

describe("per-element style", () => {
  const data: ImportedHtmlData = {
    html: `<div><a class="btn" href="/a">One</a><a class="btn" href="/b">Two</a><h2 data-wb-text-id="t1">Hi</h2></div>`,
    texts: [{ id: "t1", label: "Heading", value: "Hi" }],
  };

  it("styles one button without touching the other", () => {
    const next = applyElementStyle(data, { kind: "link", index: 1 }, { background: "#ff0000", radius: "999px", hideOnMobile: true });
    expect(readElementStyle(next, { kind: "link", index: 1 })).toEqual({ background: "#ff0000", radius: "999px", hideOnMobile: true });
    expect(readElementStyle(next, { kind: "link", index: 0 })).toEqual({});
    expect(next.html).toMatch(/href="\/b"[^>]*>|class="btn wb-hide-mobile"/);
    expect(next.html).toContain("!important");
  });

  it("clears a style again and ignores unsafe values", () => {
    const styled = applyElementStyle(data, { kind: "text", id: "t1" }, { color: "#00ff00", fontSize: "32px" });
    expect(readElementStyle(styled, { kind: "text", id: "t1" })).toEqual({ color: "#00ff00", fontSize: "32px" });
    const cleared = applyElementStyle(styled, { kind: "text", id: "t1" }, { color: "", fontSize: "" });
    expect(cleared.html).toBe(data.html);
    expect(applyElementStyle(data, { kind: "text", id: "t1" }, { color: "red;}</style>" }).html).toBe(data.html);
  });

  it("sizes an image by height so a wide logo keeps its shape", () => {
    const logo: ImportedHtmlData = { html: '<a class="brand" href="/"><img src="/logo.png" alt="" data-wb-media-key="m0"></a>', mediaSlots: [{ key: "m0", url: "/logo.png", kind: "image" }] };
    const sized = applyElementStyle(logo, { kind: "media", key: "m0" }, { imageHeight: "56px" });
    expect(readElementStyle(sized, { kind: "media", key: "m0" })).toEqual({ imageHeight: "56px" });
    expect(sized.html).toMatch(/width: auto !important; max-width: 100% !important; object-fit: contain !important; height: min\(56px, 12cqi\) !important;/);
    expect(applyElementStyle(sized, { kind: "media", key: "m0" }, { imageHeight: "" }).html).toBe(logo.html);
    // The logo is found by where it sits (brand link), not only by its description.
    expect(isLogoImage(logo, { kind: "media", key: "m0" }, "")).toBe(true);
    const hero: ImportedHtmlData = { html: '<section><img src="/hero.jpg" alt="Temple at dawn" data-wb-media-key="m0"></section>', mediaSlots: [] };
    expect(isLogoImage(hero, { kind: "media", key: "m0" }, "Temple at dawn")).toBe(false);
    const big = applyElementStyle(hero, { kind: "media", key: "m0" }, { imageHeight: "420px" }, { capCqi: 80 });
    expect(big.html).toContain("height: min(420px, 80cqi) !important;");
    expect(readElementStyle(big, { kind: "media", key: "m0" })).toEqual({ imageHeight: "420px" });
    expect(applyElementStyle(logo, { kind: "media", key: "m0" }, { imageHeight: "50vh" }).html).toBe(logo.html);
  });
});

describe("link on imported text", () => {
  const topbar: ImportedHtmlData = {
    html: '<div class="ph"><span data-wb-text-id="t0">Call: <b data-wb-text-id="t1">81119 99526</b></span></div><a href="/" data-wb-text-id="t2">Home</a>',
    texts: [
      { id: "t0", label: "Text", value: "Call:" },
      { id: "t1", label: "Bold text", value: "81119 99526" },
      { id: "t2", label: "Link", value: "Home" },
    ],
  };

  it("turns typed numbers, emails and sites into link targets", () => {
    expect(normalizeTextHref("+91 81119 99526")).toBe("tel:+918111999526");
    expect(normalizeTextHref("81119 99526")).toBe("tel:8111999526");
    expect(normalizeTextHref("sales@woodfit.example")).toBe("mailto:sales@woodfit.example");
    expect(normalizeTextHref("woodfit.example/about")).toBe("https://woodfit.example/about");
    expect(normalizeTextHref("/contact")).toBe("/contact");
  });

  it("wraps the text in a link, keeps its tag, and lists it once in the outline", () => {
    const linked = applyTextLink(topbar, "t1", "+91 81119 99526");
    expect(linked.html).toContain('<a href="tel:+918111999526" data-wb-text-link=""');
    expect(linked.html).toContain('<b data-wb-text-id="t1">81119 99526</b></a>');
    expect(readTextLink(linked, "t1")).toBe("tel:+918111999526");
    const outline = readImportedOutline(linked);
    expect(outline.main.filter((entry) => entry.kind === "link")).toHaveLength(1);
    expect(outline.main.some((entry) => entry.kind === "text" && entry.id === "t1")).toBe(true);
  });

  it("changes and removes the link again", () => {
    const linked = applyTextLink(topbar, "t1", "81119 99526");
    expect(readTextLink(applyTextLink(linked, "t1", "81119 99527"), "t1")).toBe("tel:8111999527");
    expect(applyTextLink(linked, "t1", "").html).toBe(topbar.html);
  });

  it("refuses unsafe targets and text already inside an imported link", () => {
    expect(applyTextLink(topbar, "t1", "javascript:alert(1)").html).toBe(topbar.html);
    expect(canLinkText(topbar, "t2")).toBe(false);
    expect(applyTextLink(topbar, "t2", "/contact").html).toBe(topbar.html);
  });
});
