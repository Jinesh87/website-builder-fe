// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { autoRowIconLink, readIconLinkLayout, setIconLinkLayout } from "./imported-icon-rows.ts";

const icon = (name: string) => `<a href="https://${name}.com" data-wb-icon-only="1" aria-label="${name}"><svg data-wb-icon="brand:${name}"></svg> </a>`;
const anchors = (html: string) => { const t = document.createElement("template"); t.innerHTML = html; return Array.from(t.content.querySelectorAll("a[href]")).map((a) => a.getAttribute("href")); };

const shapes: Record<string, string> = {
  "list items": `<ul><li><a href="tel:1">+91 1</a></li><li>${icon("instagram")}</li><li>${icon("facebook")}</li><li>${icon("whatsapp")}</li></ul>`,
  "paragraphs": `<div class="col"><p><a href="tel:1">+91 1</a></p><p>${icon("instagram")}</p><p>${icon("facebook")}</p><p>${icon("whatsapp")}</p></div>`,
  "bare links": `<div class="col"><a href="tel:1">+91 1</a>${icon("instagram")}${icon("facebook")}${icon("whatsapp")}</div>`,
};

describe("imported icon-only link rows", () => {
  for (const [name, html] of Object.entries(shapes)) {
    it(`side by side and back again: ${name}`, () => {
      expect(readIconLinkLayout(html, 2)).toBe("stack");
      const row = setIconLinkLayout(html, 2, "row");
      expect(row.match(/data-wb-icon-row/g)).toHaveLength(1);
      expect(readIconLinkLayout(row, 1)).toBe("row");
      expect(anchors(row)).toEqual(anchors(html)); // link order (and so editor indexes) unchanged
      expect(row).not.toContain("tel:1\" data-wb"); // the phone link stays outside
      const back = setIconLinkLayout(row, 1, "stack");
      expect(back).not.toContain("data-wb-icon-row");
      expect(readIconLinkLayout(back, 3)).toBe("stack");
      expect(anchors(back)).toEqual(anchors(html));
      // A stacked run isn't regrouped when another link is made icon-only.
      expect(autoRowIconLink(back, 2)).toBe(back);
    });
  }

  it("ticking icon only next to other icon links groups them", () => {
    expect(autoRowIconLink(shapes["list items"]!, 3)).toContain("data-wb-icon-row");
  });

  it("a single icon link or a text link has no layout option", () => {
    const one = `<ul><li><a href="tel:1">+91 1</a></li><li>${icon("instagram")}</li></ul>`;
    expect(readIconLinkLayout(one, 1)).toBeNull();
    expect(readIconLinkLayout(one, 0)).toBeNull();
  });
});
