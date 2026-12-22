import type { ReactNode } from "react";
import { Label, Switch } from "@heroui/react";
import type { OfferDesign, OfferDisplay } from "../../api/offers.ts";
import { ImageField } from "../institute/institute-fields.tsx";

type Choice<K extends keyof OfferDesign> = { value: OfferDesign[K]; label: string }[];

const LOOKS: Choice<"look"> = [
  { value: "solid", label: "Solid" },
  { value: "gradient", label: "Gradient" },
  { value: "light", label: "White" },
  { value: "ticket", label: "Coupon" },
  { value: "dark", label: "Dark" },
  { value: "outline", label: "Outline" },
  { value: "glass", label: "Glass" },
  { value: "pattern", label: "Stripes" },
];
const ANIMATIONS: Choice<"animation"> = [
  { value: "slide", label: "Slide up" },
  { value: "fade", label: "Fade in" },
  { value: "zoom", label: "Zoom in" },
  { value: "bounce", label: "Bounce" },
  { value: "none", label: "None" },
];
const BUTTON_EFFECTS: Choice<"buttonEffect"> = [
  { value: "none", label: "None" },
  { value: "pulse", label: "Pulse" },
  { value: "shine", label: "Shine" },
];
/** Styles with a white face: dark text and a button in the main colour. */
const LIGHT_LOOKS: OfferDesign["look"][] = ["light", "outline", "glass"];
const POSITIONS: Choice<"position"> = [
  { value: "bottom", label: "Bottom" },
  { value: "top", label: "Top" },
  { value: "corner", label: "Corner card" },
];
const SHAPES: Choice<"shape"> = [
  { value: "square", label: "Square" },
  { value: "rounded", label: "Rounded" },
  { value: "round", label: "Very round" },
];
const SIZES: Choice<"size"> = [
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" },
];
const IMAGE_PLACES: Choice<"imagePlace"> = [
  { value: "top", label: "On top" },
  { value: "side", label: "At the side" },
  { value: "cover", label: "Behind the text" },
];

function Pick<K extends keyof OfferDesign>({ label, options, value, onPick }: { label: string; options: Choice<K>; value: OfferDesign[K]; onPick: (value: OfferDesign[K]) => void }) {
  return (
    <div role="group" aria-label={label}>
      <span className="mb-1 block text-sm font-medium text-ink">{label}</span>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => (
          <button
            key={option.label}
            type="button"
            aria-pressed={value === option.value}
            onClick={() => onPick(option.value)}
            className={`rounded-lg border px-3 py-1.5 text-sm ${value === option.value ? "border-brand bg-brand-soft font-semibold text-ink ring-1 ring-brand" : "border-ed-border text-ink hover:border-ink-muted"}`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** A colour, or the automatic one until the owner picks. */
function Colour({ label, auto, value, start, onChange }: { label: string; auto: string; value: string | null; start: string; onChange: (value: string | null) => void }): ReactNode {
  return (
    <div>
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-ink">{label}</span>
        <input type="color" className="h-10 w-full cursor-pointer rounded-lg border border-ed-border bg-surface p-1" value={value ?? start} onChange={(e) => onChange(e.target.value)} />
      </label>
      {value ? (
        <button type="button" className="mt-1 text-xs font-medium text-ed-accent hover:underline" onClick={() => onChange(null)}>
          Use automatic
        </button>
      ) : (
        <span className="mt-1 block text-xs text-ink-muted">{auto}</span>
      )}
    </div>
  );
}

type Props = {
  websiteId: string;
  clientId: string;
  display: OfferDisplay;
  design: OfferDesign;
  imageUrl: string;
  /** The website's main colour, shown until another is picked. */
  siteColor: string;
  onDesign: (patch: Partial<OfferDesign>) => void;
  onImage: (url: string) => void;
};

/** How the offer looks: style, place, shape, size, colours, picture and countdown. */
export default function OfferDesignFields({ websiteId, clientId, display, design, imageUrl, siteColor, onDesign, onImage }: Props) {
  const popup = display === "popup";
  const light = LIGHT_LOOKS.includes(design.look);
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Pick<"look"> label="Style" options={LOOKS} value={design.look} onPick={(look) => onDesign({ look })} />
        {!popup && <Pick<"position"> label="Where it shows" options={POSITIONS} value={design.position} onPick={(position) => onDesign({ position })} />}
        <Pick<"shape"> label="Corners" options={SHAPES} value={design.shape} onPick={(shape) => onDesign({ shape })} />
        <Pick<"size"> label="Size" options={SIZES} value={design.size} onPick={(size) => onDesign({ size })} />
        <Pick<"animation"> label="How it appears" options={ANIMATIONS} value={design.animation} onPick={(animation) => onDesign({ animation })} />
        <Pick<"buttonEffect"> label="Button effect" options={BUTTON_EFFECTS} value={design.buttonEffect} onPick={(buttonEffect) => onDesign({ buttonEffect })} />
      </div>
      <div className="grid grid-cols-3 gap-4">
        <Colour label="Main colour" auto="Your website's colour" value={design.color} start={siteColor} onChange={(color) => onDesign({ color })} />
        <Colour label="Text" auto="Picked to be readable" value={design.textColor} start={light ? "#0f172a" : "#ffffff"} onChange={(textColor) => onDesign({ textColor })} />
        <Colour label="Button" auto="Picked to match" value={design.buttonColor} start={light ? (design.color ?? siteColor) : "#ffffff"} onChange={(buttonColor) => onDesign({ buttonColor })} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <ImageField clientId={clientId} websiteId={websiteId} value={{ mediaId: null, url: imageUrl }} onChange={(image) => onImage(image.url)} />
        {popup && imageUrl && <Pick<"imagePlace"> label="Photo place" options={IMAGE_PLACES} value={design.imagePlace} onPick={(imagePlace) => onDesign({ imagePlace })} />}
      </div>
      <Switch isSelected={design.countdown} onChange={(countdown: boolean) => onDesign({ countdown })}>
        <Switch.Content>
          <Switch.Control>
            <Switch.Thumb />
          </Switch.Control>
          <Label className="text-sm font-medium text-ink">Show a countdown to the end time</Label>
        </Switch.Content>
      </Switch>
    </div>
  );
}
