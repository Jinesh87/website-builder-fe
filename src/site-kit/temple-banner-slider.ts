import type { ImportedHtmlData } from "./types.ts";

/**
 * Temple Connect websites made before the home banner slider: their banner is one text-and-picture row.
 * makeBannerSlider wraps that row as slide 1 of a slider (same marks as the template: data-wb-slider /
 * data-wb-slide, see imported-ui-runtime.js); the owner then adds slides with "Add a copy below".
 * Keep in step with backend seeder/design-library/ecommerce/temple-connect.hero-slides.ts.
 */
const OPEN = '<div class="hero"><div class="wrap">';
const ROW_END = /(<img class="scene"[^>]*data-wb-media-key="m\d+"[^>]*>\s*)<\/div><\/div>(<nav class="quick")/;

const slideCss = (scope: string) =>
  `\n.wb-site .${scope} .hero [data-wb-slide] h2{font-family:Marcellus,Georgia,serif;font-weight:400;line-height:1.1;text-wrap:balance;margin:0 0 .4em;font-size:clamp(34px,5cqw,52px)}` +
  `\n.wb-site .${scope} .hero [data-wb-slider]{padding-bottom:clamp(30px,4cqw,44px)}`;

/** True for an old Temple Connect banner that can become a slider. */
export function canMakeBannerSlider(html: string | undefined): boolean {
  return Boolean(html) && !html!.includes("data-wb-slider") && html!.includes(OPEN) && ROW_END.test(html!);
}

/** The banner as a one-slide slider (looks the same until a second slide is added). */
export function makeBannerSlider(data: ImportedHtmlData): ImportedHtmlData {
  const html = data.html || "";
  if (!canMakeBannerSlider(html)) return data;
  const next = html
    .replace(OPEN, '<div class="hero"><div data-wb-slider=""><div class="wrap" data-wb-slide="">')
    .replace(ROW_END, (_all, picture: string, nav: string) => `${picture}</div></div></div>${nav}`);
  return { ...data, html: next, css: `${data.css ?? ""}${data.scope ? slideCss(data.scope) : ""}` };
}

/** "own" = words per slide, "same" = slide 1's words stay and only pictures change. */
export type SliderText = "own" | "same";
/** Seconds between slides as ms, or "off" = visitors move it with the dots and arrows only. */
export type SliderAuto = "3000" | "5000" | "8000" | "off";
/** Corner roundness of the slide pictures in px; "6" is the default. */
export type SliderRound = "0" | "6" | "12" | "20";
export type SliderOptions = { text: SliderText; auto: SliderAuto; round: SliderRound };

const OPEN_TAG = /<div data-wb-slider=""[^>]*>/;

/** The slider's settings, read from its opening tag; null when the block has no slider. */
export function readSliderOptions(html: string | undefined): SliderOptions | null {
  const tag = html ? OPEN_TAG.exec(html)?.[0] : undefined;
  if (!tag) return null;
  const ms = /data-wb-slider-ms="(\d+)"/.exec(tag)?.[1];
  const auto: SliderAuto = tag.includes('data-wb-slider-auto="off"') ? "off" : ms === "3000" || ms === "8000" ? ms : "5000";
  const r = /data-wb-slider-round="(\d+)"/.exec(tag)?.[1];
  const round: SliderRound = r === "0" || r === "12" || r === "20" ? r : "6";
  return { text: tag.includes('data-wb-slider-text="same"') ? "same" : "own", auto, round };
}

export function writeSliderOptions(html: string, options: SliderOptions): string {
  const attrs =
    (options.text === "same" ? ' data-wb-slider-text="same"' : "") +
    (options.auto === "off" ? ' data-wb-slider-auto="off"' : options.auto !== "5000" ? ` data-wb-slider-ms="${options.auto}"` : "") +
    (options.round !== "6" ? ` data-wb-slider-round="${options.round}"` : "");
  return html.replace(OPEN_TAG, `<div data-wb-slider=""${attrs}>`);
}

export const readSliderText = (html: string | undefined): SliderText | null => readSliderOptions(html)?.text ?? null;

export function setSliderText(html: string, text: SliderText): string {
  const options = readSliderOptions(html);
  return options ? writeSliderOptions(html, { ...options, text }) : html;
}
