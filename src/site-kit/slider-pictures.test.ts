// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import {
  addSliderPicture,
  extraSliderPictures,
  moveSliderPicture,
  readSliderPictures,
  removeSliderPicture,
  setSliderPicture,
  tidySliderPictures,
} from "./slider-pictures.ts";
import type { ImportedHtmlData } from "./types.ts";

let ids = 0;
const slide = (pics: string[]) => {
  const t = (ids += 1);
  const imgs = pics.map((p) => {
    ids += 1;
    return `<img class="scene" src="${p}" alt="" data-wb-media-key="m${ids}">`;
  });
  return `<div class="wrap" data-wb-slide=""><div><h1 data-wb-text-id="t${t}">Words</h1></div>${imgs.join("")}</div>`;
};
const build = (slides: string[][]): ImportedHtmlData => {
  ids = 0;
  const html = `<div class="hero"><div data-wb-slider="" data-wb-slider-text="same">${slides.map(slide).join("")}</div></div>`;
  const tpl = document.createElement("template");
  tpl.innerHTML = html;
  const mediaSlots = [...tpl.content.querySelectorAll("img")].map((img) => ({
    key: img.getAttribute("data-wb-media-key")!,
    kind: "image" as const,
    url: img.getAttribute("src")!,
    alt: "",
  }));
  const texts = [...tpl.content.querySelectorAll("[data-wb-text-id]")].map((el) => ({ id: el.getAttribute("data-wb-text-id")!, label: "Heading", value: "Words" }));
  return { html, css: "", scope: "wbi-abcd1234", mediaSlots, texts };
};
const urls = (d: ImportedHtmlData) => readSliderPictures(d).map((p) => p.url);

describe("slider pictures", () => {
  it("lists one picture per slide and counts the extra ones", () => {
    const d = build([["/a", "/b"], ["/c", "/b"], ["/d", "/e"], ["/d", "/e"]]);
    expect(urls(d)).toEqual(["/a", "/c", "/d", "/d"]);
    expect(extraSliderPictures(d)).toBe(4);
  });

  it("gives every picture its own place and drops repeats, keeping slide 1's words first", () => {
    const d = tidySliderPictures(build([["/a", "/b"], ["/c", "/b"], ["/d", "/e"], ["/d", "/e"]]));
    expect(extraSliderPictures(d)).toBe(0);
    expect(urls(d)).toEqual(["/a", "/b", "/c", "/d", "/e"]);
    expect(d.html).toContain("Words");
  });

  it("adds, changes, moves and removes pictures without moving slide 1", () => {
    let d = build([["/a"], ["/b"]]);
    d = addSliderPicture(d);
    expect(urls(d)).toEqual(["/a", "/b", "/b"]);
    const third = readSliderPictures(d)[2]!;
    d = setSliderPicture(d, third.key, "/c", "C");
    expect(urls(d)).toEqual(["/a", "/b", "/c"]);
    d = moveSliderPicture(d, 0, 1);
    expect(urls(d)).toEqual(["/b", "/a", "/c"]);
    const firstSlideWords = d.html!.indexOf('data-wb-text-id="t1"');
    d = removeSliderPicture(d, 0);
    expect(urls(d)).toEqual(["/a", "/c"]);
    expect(d.html!.indexOf('data-wb-text-id="t1"')).toBe(firstSlideWords);
    expect(removeSliderPicture(removeSliderPicture(d, 0), 0).html).toBe(removeSliderPicture(d, 0).html);
  });
});
