// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { readImportedGroups } from "./imported-html-structure.ts";
import { canMakeBannerSlider, makeBannerSlider, readSliderOptions, readSliderText, setSliderText, writeSliderOptions } from "./temple-banner-slider.ts";

const OLD =
  '<div class="hero"><div class="wrap"><div><h1 data-wb-text-id="t1">Temple</h1></div>' +
  '<img class="scene" src="/a.svg" alt="" data-wb-media-key="m0"></div></div><nav class="quick"><a href="/poojas">Book</a></nav>';

describe("temple banner slider", () => {
  it("turns an old banner into a one-slide slider the editor lists as Slides", () => {
    expect(canMakeBannerSlider(OLD)).toBe(true);
    const next = makeBannerSlider({ html: OLD, css: "", scope: "wbi-abcd1234" });
    expect(next.html).toBe(
      '<div class="hero"><div data-wb-slider=""><div class="wrap" data-wb-slide=""><div><h1 data-wb-text-id="t1">Temple</h1></div>' +
        '<img class="scene" src="/a.svg" alt="" data-wb-media-key="m0"></div></div></div><nav class="quick"><a href="/poojas">Book</a></nav>',
    );
    expect(next.css).toContain(".wb-site .wbi-abcd1234 .hero [data-wb-slider]");
    expect(readImportedGroups(next.html!).some((group) => group.label.startsWith("1 slides"))).toBe(true);
    expect(canMakeBannerSlider(next.html)).toBe(false);
  });

  it("leaves other blocks alone", () => {
    expect(canMakeBannerSlider('<div class="band"><h2>Hi</h2></div>')).toBe(false);
  });

  it("switches between words per slide and the same words with only pictures changing", () => {
    const slider = makeBannerSlider({ html: OLD, css: "", scope: "wbi-abcd1234" }).html!;
    expect(readSliderText(slider)).toBe("own");
    const same = setSliderText(slider, "same");
    expect(same).toContain('<div data-wb-slider="" data-wb-slider-text="same">');
    expect(readSliderText(same)).toBe("same");
    expect(setSliderText(same, "own")).toBe(slider);
    expect(readSliderText(OLD)).toBeNull();
  });
});

describe("slider settings", () => {
  it("stores the speed or autoplay off on the slider and reads it back", () => {
    const slider = makeBannerSlider({ html: OLD, css: "", scope: "wbi-abcd1234" }).html!;
    expect(readSliderOptions(slider)).toEqual({ text: "own", auto: "5000", round: "6" });
    const fast = writeSliderOptions(slider, { text: "same", auto: "3000", round: "6" });
    expect(fast).toContain('<div data-wb-slider="" data-wb-slider-text="same" data-wb-slider-ms="3000">');
    expect(readSliderOptions(fast)).toEqual({ text: "same", auto: "3000", round: "6" });
    const off = writeSliderOptions(fast, { text: "own", auto: "off", round: "0" });
    expect(readSliderOptions(off)).toEqual({ text: "own", auto: "off", round: "0" });
    expect(writeSliderOptions(off, { text: "own", auto: "5000", round: "6" })).toBe(slider);
  });
});
