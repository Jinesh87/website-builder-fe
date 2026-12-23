import { duplicateImportedItem, readImportedGroups, removeImportedElement, removeImportedItem } from "./imported-html-structure.ts";
import { applyImportedHtmlEdits } from "./sections/ImportedHtmlSection.tsx";
import type { ImportedHtmlData } from "./types.ts";

/**
 * "Same words, only pictures change" sliders, seen as a plain list of pictures: picture N is the main picture of
 * slide N (slide 1 also holds the words everyone sees). Adding a picture copies the last slide, so its words stay
 * hidden; removing or moving keeps slide 1 (and its words) first by moving the pictures, not the slides.
 */
export type SliderPicture = { slide: number; key: string; url: string; alt: string };

function slidesOf(html: string): Element[] {
  if (typeof document === "undefined") return [];
  const template = document.createElement("template");
  template.innerHTML = html;
  return [...template.content.querySelectorAll("[data-wb-slider] > [data-wb-slide]")];
}

const picturesIn = (slide: Element) => [...slide.querySelectorAll(":scope > img[data-wb-media-key]")];

const slideGroup = (html: string) => readImportedGroups(html).findIndex((g) => /^\d+ slides:/.test(g.label));

/** One entry per slide that has a picture. */
export function readSliderPictures(data: ImportedHtmlData): SliderPicture[] {
  return slidesOf(data.html || "").flatMap((slide, n) => {
    const img = picturesIn(slide)[0];
    if (!img) return [];
    const key = img.getAttribute("data-wb-media-key")!;
    const slot = data.mediaSlots?.find((s) => s.key === key);
    return [{ slide: n, key, url: slot?.url ?? img.getAttribute("src") ?? "", alt: slot?.alt ?? img.getAttribute("alt") ?? "" }];
  });
}

/** How many pictures sit inside a slide besides its main one (made by copying an image in the editor). */
export const extraSliderPictures = (data: ImportedHtmlData) =>
  slidesOf(data.html || "").reduce((sum, slide) => sum + Math.max(0, picturesIn(slide).length - 1), 0);

export function setSliderPicture(data: ImportedHtmlData, key: string, url: string, alt: string): ImportedHtmlData {
  const exists = data.mediaSlots?.some((s) => s.key === key);
  const mediaSlots = exists
    ? data.mediaSlots!.map((s) => (s.key === key ? { ...s, url, alt } : s))
    : [...(data.mediaSlots ?? []), { key, kind: "image" as const, url, alt }];
  return { ...data, mediaSlots, html: applyImportedHtmlEdits(data.html || "", data.texts, mediaSlots) };
}

/** A new picture at the end (a copy of the last one until the owner uploads its own). */
export function addSliderPicture(data: ImportedHtmlData): ImportedHtmlData {
  const group = slideGroup(data.html || "");
  const count = slidesOf(data.html || "").length;
  return group < 0 || count === 0 ? data : duplicateImportedItem(data, group, count - 1);
}

/** Moves picture `at` one place up or down by swapping it with its neighbour. */
export function moveSliderPicture(data: ImportedHtmlData, at: number, delta: -1 | 1): ImportedHtmlData {
  const pictures = readSliderPictures(data);
  const a = pictures[at];
  const b = pictures[at + delta];
  if (!a || !b) return data;
  return setSliderPicture(setSliderPicture(data, a.key, b.url, b.alt), b.key, a.url, a.alt);
}

/** Removes picture `at`; the last picture stays (the banner needs one). */
export function removeSliderPicture(data: ImportedHtmlData, at: number): ImportedHtmlData {
  const pictures = readSliderPictures(data);
  const group = slideGroup(data.html || "");
  if (pictures.length < 2 || group < 0 || !pictures[at]) return data;
  let next = data;
  // Shift the later pictures up one place, then drop the last slide: slide 1 and its words stay.
  for (let n = at; n < pictures.length - 1; n += 1) next = setSliderPicture(next, pictures[n]!.key, pictures[n + 1]!.url, pictures[n + 1]!.alt);
  return removeImportedItem(next, group, pictures[pictures.length - 1]!.slide);
}

/**
 * Every picture gets its own place: a slide holding extra pictures is copied once per extra picture, each copy
 * keeping one of them; then repeated pictures are dropped. Words of slide 1 are untouched.
 */
export function tidySliderPictures(data: ImportedHtmlData): ImportedHtmlData {
  const group = slideGroup(data.html || "");
  if (group < 0) return data;
  let next = data;
  for (let guard = 0; guard < 40; guard += 1) {
    const slides = slidesOf(next.html || "");
    const at = slides.findIndex((slide) => picturesIn(slide).length > 1);
    if (at < 0) break;
    const extraKey = picturesIn(slides[at]!)[1]!.getAttribute("data-wb-media-key")!;
    next = duplicateImportedItem(next, group, at);
    const copy = slidesOf(next.html || "")[at + 1];
    const copyFirst = copy && picturesIn(copy)[0]?.getAttribute("data-wb-media-key");
    next = removeImportedElement(next, { kind: "media", key: extraKey });
    if (copyFirst) next = removeImportedElement(next, { kind: "media", key: copyFirst });
  }
  const seen = new Set<string>();
  const repeats = readSliderPictures(next).filter((p) => (seen.has(p.url) ? true : (seen.add(p.url), false)));
  for (const p of [...repeats].reverse()) next = removeImportedItem(next, group, p.slide);
  return next;
}
