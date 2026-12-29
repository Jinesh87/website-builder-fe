// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { attachEditorSliders } from "./slider-editor.ts";

describe("banner slider in the editor", () => {
  it.each(["", ' data-wb-slider-text="same"'])("moves on to the left from the last slide to the first (%s)", (attrs) => {
    document.body.innerHTML = `<div class="wb-editor-section-wrap"><div id="r"><div data-wb-slider=""${attrs}>${'<div data-wb-slide=""><img></div>'.repeat(3)}</div></div></div>`;
    attachEditorSliders(document.querySelector<HTMLElement>("#r"), { value: 2 });
    const slides = [...document.querySelectorAll("[data-wb-slide]")];
    const [prev, next] = [...document.querySelectorAll<HTMLElement>(".wb-slider-editnav button")];
    next!.click();
    expect(slides[0]!.classList.contains("is-active")).toBe(true);
    expect(slides[2]!.classList.contains("is-before")).toBe(true);
    prev!.click();
    expect(slides[2]!.classList.contains("is-active")).toBe(true);
    expect(slides[0]!.classList.contains("is-before")).toBe(false);
  });
});
