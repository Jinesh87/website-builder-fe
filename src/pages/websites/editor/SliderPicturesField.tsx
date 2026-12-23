import { ArrowDown, ArrowUp, ImagePlus, Trash2, Wand2 } from "lucide-react";
import {
  addSliderPicture,
  extraSliderPictures,
  moveSliderPicture,
  readSliderPictures,
  removeSliderPicture,
  setSliderPicture,
  tidySliderPictures,
} from "../../../site-kit/slider-pictures.ts";
import type { ImportedHtmlData } from "../../../site-kit/types.ts";
import { ImageField } from "./fields.tsx";

const iconButton =
  "inline-flex size-7 items-center justify-center rounded-ed border border-ed-border bg-ed-panel text-ed-muted hover:text-ed-text disabled:opacity-40";

/** "Same words, only pictures change": just the pictures, in order (the words are edited on the canvas / Content). */
export function SliderPicturesField({ data, onChange }: { data: ImportedHtmlData; onChange: (data: ImportedHtmlData) => void }) {
  const pictures = readSliderPictures(data);
  const extras = extraSliderPictures(data);
  return (
    <div className="mt-3 grid gap-2">
      <p className="text-ed-xs font-semibold text-ed-text">Pictures ({pictures.length})</p>
      {extras > 0 ? (
        <div className="rounded-ed border border-amber-300 bg-amber-50 p-2 text-ed-2xs text-amber-900">
          {extras === 1 ? "1 picture is" : `${extras} pictures are`} stuck inside another slide, so it shows under the words.
          <button
            type="button"
            className="mt-1.5 inline-flex items-center gap-1 rounded-ed bg-amber-600 px-2 py-1 font-semibold text-white"
            onClick={() => onChange(tidySliderPictures(data))}
          >
            <Wand2 className="size-3" aria-hidden /> Give each picture its own place
          </button>
        </div>
      ) : null}
      {pictures.map((picture, n) => (
        <div key={picture.key} className="rounded-ed border border-ed-border bg-ed-panel p-2">
          <ImageField
            label={`Picture ${n + 1}${n === 0 ? " (shown first)" : ""}`}
            value={picture.url ? { url: picture.url, alt: picture.alt } : undefined}
            onChange={(value) => onChange(setSliderPicture(data, picture.key, value?.url ?? "", value?.alt ?? picture.alt))}
          />
          <div className="mt-1.5 flex items-center gap-1.5">
            <button type="button" className={iconButton} aria-label="Move up" disabled={n === 0} onClick={() => onChange(moveSliderPicture(data, n, -1))}>
              <ArrowUp className="size-3.5" aria-hidden />
            </button>
            <button
              type="button"
              className={iconButton}
              aria-label="Move down"
              disabled={n === pictures.length - 1}
              onClick={() => onChange(moveSliderPicture(data, n, 1))}
            >
              <ArrowDown className="size-3.5" aria-hidden />
            </button>
            <button
              type="button"
              className={`${iconButton} ml-auto`}
              aria-label="Remove picture"
              disabled={pictures.length < 2}
              onClick={() => onChange(removeSliderPicture(data, n))}
            >
              <Trash2 className="size-3.5" aria-hidden />
            </button>
          </div>
        </div>
      ))}
      <button
        type="button"
        className="inline-flex items-center justify-center gap-1.5 rounded-ed border border-dashed border-ed-accent px-2 py-2 text-ed-xs font-semibold text-ed-accent"
        onClick={() => onChange(addSliderPicture(data))}
      >
        <ImagePlus className="size-3.5" aria-hidden /> Add picture
      </button>
      <p className="text-ed-2xs text-ed-muted">A new picture starts as a copy of the last one: upload your own in it.</p>
    </div>
  );
}
