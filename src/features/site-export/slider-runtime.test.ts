// @vitest-environment happy-dom
import { beforeAll, describe, expect, it } from "vitest";

/** The live page's picture slider: forward always comes from the right, also from the last slide to the first. */
describe("picture slider", () => {
  let slides: HTMLElement[];
  const press = (selector: string) => document.querySelector<HTMLElement>(selector)!.click();
  const shown = () => slides.findIndex((slide) => slide.classList.contains("is-active"));

  beforeAll(async () => {
    document.body.innerHTML = `<div data-wb-slider="">${'<div data-wb-slide=""></div>'.repeat(3)}</div>`;
    await import("./imported-ui-runtime.js");
    document.dispatchEvent(new Event("DOMContentLoaded"));
    slides = [...document.querySelectorAll<HTMLElement>("[data-wb-slide]")];
  });

  it("sends every slide out to the left when moving on, the last one too", () => {
    for (const [from, to] of [[0, 1], [1, 2], [2, 0], [0, 1]] as const) {
      press(".wb-slider-next");
      expect(shown()).toBe(to);
      expect(slides[from]!.classList.contains("is-before")).toBe(true);
      expect(slides[to]!.classList.contains("is-before")).toBe(false);
    }
  });

  it("goes the other way only when asked to go back", () => {
    press(".wb-slider-prev");
    expect(shown()).toBe(0);
    expect(slides[1]!.classList.contains("is-before")).toBe(false);
  });
});
