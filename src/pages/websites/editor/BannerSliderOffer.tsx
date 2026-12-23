import { GalleryHorizontal } from "lucide-react";
import {
  canMakeBannerSlider,
  makeBannerSlider,
  readSliderOptions,
  writeSliderOptions,
  type SliderAuto,
  type SliderRound,
  type SliderOptions,
  type SliderText,
} from "../../../site-kit/temple-banner-slider.ts";
import type { ImportedHtmlData } from "../../../site-kit/types.ts";
import { SliderPicturesField } from "./SliderPicturesField.tsx";

const box = "rounded-ed-lg border border-ed-accent/30 bg-ed-accent/5 p-3";
const title = "flex items-center gap-1.5 text-ed-xs font-semibold text-ed-text";

const TEXT_CHOICES: { value: SliderText; label: string; hint: string }[] = [
  { value: "own", label: "Each slide has its own words", hint: "The whole slide (words, buttons and picture) slides; dots under the banner." },
  { value: "same", label: "Same words, only pictures change", hint: "Slide 1's words stay; only the picture slides, with dots and arrows on it." },
];

const AUTO_CHOICES: { value: SliderAuto; label: string }[] = [
  { value: "3000", label: "Every 3 seconds" },
  { value: "5000", label: "Every 5 seconds" },
  { value: "8000", label: "Every 8 seconds" },
  { value: "off", label: "Off: visitors use the arrows and dots" },
];

const ROUND_CHOICES: { value: SliderRound; label: string }[] = [
  { value: "0", label: "Square" },
  { value: "6", label: "Slightly rounded" },
  { value: "12", label: "Rounded" },
  { value: "20", label: "Very rounded" },
];

/**
 * Picture slider settings of a block: an old Temple Connect banner gets "Turn into a slider"; a slider gets the
 * choice between words per slide and the same words with only the pictures changing.
 */
export function BannerSliderOffer({ data, onChange }: { data: ImportedHtmlData; onChange: (data: ImportedHtmlData) => void }) {
  const options = readSliderOptions(data.html);
  const set = (patch: Partial<SliderOptions>) => options && onChange({ ...data, html: writeSliderOptions(data.html || "", { ...options, ...patch }) });
  if (options) {
    return (
      <div className={box}>
        <p className={title}>
          <GalleryHorizontal className="size-3.5 text-ed-accent" aria-hidden /> Picture slider
        </p>
        <p className="mt-1 text-ed-2xs leading-normal text-ed-muted">
          {options.text === "same"
            ? "On the website the pictures change by themselves while the words stay. Add, change and order the pictures below."
            : "On the website the slides move sideways by themselves. Use the ‹ › at the top of the canvas to see each slide here, and the Slides list below to add, remove or reorder them."}
        </p>
        <div className="mt-2 grid gap-1.5" role="radiogroup" aria-label="Slider words">
          {TEXT_CHOICES.map((choice) => (
            <label key={choice.value} className="flex cursor-pointer items-start gap-2 rounded-ed border border-ed-border bg-ed-panel px-2.5 py-2">
              <input
                type="radio"
                name="wb-slider-text"
                className="mt-0.5"
                checked={options.text === choice.value}
                onChange={() => set({ text: choice.value })}
              />
              <span>
                <span className="block text-ed-xs font-medium text-ed-text">{choice.label}</span>
                <span className="block text-ed-2xs text-ed-muted">{choice.hint}</span>
              </span>
            </label>
          ))}
        </div>
        <label className="mt-2 grid gap-1 text-ed-xs font-medium text-ed-text">
          Moves to the next slide by itself
          <select
            className="h-8 rounded-ed border border-ed-border bg-ed-panel px-2 text-ed-xs text-ed-text"
            value={options.auto}
            onChange={(event) => set({ auto: event.target.value as SliderAuto })}
          >
            {AUTO_CHOICES.map((choice) => (
              <option key={choice.value} value={choice.value}>
                {choice.label}
              </option>
            ))}
          </select>
        </label>
        <label className="mt-2 grid gap-1 text-ed-xs font-medium text-ed-text">
          Picture corners
          <select
            className="h-8 rounded-ed border border-ed-border bg-ed-panel px-2 text-ed-xs text-ed-text"
            value={options.round}
            onChange={(event) => set({ round: event.target.value as SliderRound })}
          >
            {ROUND_CHOICES.map((choice) => (
              <option key={choice.value} value={choice.value}>
                {choice.label}
              </option>
            ))}
          </select>
        </label>
        {options.text === "same" ? <SliderPicturesField data={data} onChange={onChange} /> : null}
      </div>
    );
  }
  if (!canMakeBannerSlider(data.html)) return null;
  return (
    <div className={box}>
      <p className={title}>
        <GalleryHorizontal className="size-3.5 text-ed-accent" aria-hidden /> Picture slider
      </p>
      <p className="mt-1 text-ed-2xs leading-normal text-ed-muted">
        Show several pictures here, each with its own words and buttons. Your current picture and text become slide 1;
        then use “Add a copy below” in the Slides list to add more.
      </p>
      <button
        type="button"
        onClick={() => onChange(makeBannerSlider(data))}
        className="mt-2 rounded-ed bg-ed-accent px-2.5 py-1.5 text-ed-2xs font-semibold text-white hover:opacity-90"
      >
        Turn this banner into a slider
      </button>
    </div>
  );
}
