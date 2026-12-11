import { useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, X } from "lucide-react";
import type { JewelleryImage } from "../../api/jewellery.ts";
import MediaPickerDialog from "../media/MediaPickerDialog.tsx";
import { areaClass, inputClass, labelClass } from "../institute/institute-fields.tsx";

/** Free text with suggestions (e.g. Rings, Necklaces…). */
export function CategoryField(props: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  const id = `cat-${props.label.replace(/\W+/g, "-").toLowerCase()}`;
  return (
    <label className={labelClass}>
      {props.label}
      <input className={inputClass} list={id} maxLength={80} value={props.value} onChange={(e) => props.onChange(e.target.value)} />
      <datalist id={id}>
        {props.options.map((o) => (
          <option key={o} value={o} />
        ))}
      </datalist>
    </label>
  );
}

export function AreaField(props: { label: string; value: string; max: number; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <label className={labelClass}>
      {props.label}
      <textarea className={areaClass} maxLength={props.max} value={props.value} placeholder={props.placeholder} onChange={(e) => props.onChange(e.target.value)} />
    </label>
  );
}

export function Check(props: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-start gap-2 text-sm text-ink">
      <input type="checkbox" className="mt-0.5 size-4 accent-ed-accent" checked={props.checked} onChange={(e) => props.onChange(e.target.checked)} />
      <span>
        {props.label}
        {props.hint && <span className="block text-xs text-ink-muted">{props.hint}</span>}
      </span>
    </label>
  );
}

const small = "grid size-6 place-items-center rounded bg-white/90 text-ink shadow-ed-xs hover:text-ed-accent disabled:opacity-30";

/** Several photos from the media library, in order; the first is the cover. */
export function ImagesField(props: { clientId: string; websiteId: string; value: JewelleryImage[]; max: number; onChange: (v: JewelleryImage[]) => void }) {
  const [picking, setPicking] = useState(false);
  const list = props.value;
  const move = (i: number, d: -1 | 1) => {
    const next = [...list];
    const [item] = next.splice(i, 1);
    next.splice(i + d, 0, item!);
    props.onChange(next);
  };
  return (
    <div className={labelClass}>
      Photos <span className="font-normal text-ink-muted">The first one is shown on cards. Sketches, CAD renders and photos all work.</span>
      <div className="flex flex-wrap gap-2">
        {list.map((img, i) => (
          <div key={`${img.url}-${i}`} className="relative">
            <img src={img.url} alt="" className="h-20 w-20 rounded-lg border border-line object-cover" />
            <div className="absolute inset-x-1 bottom-1 flex justify-between">
              <button type="button" aria-label="Move earlier" className={small} disabled={i === 0} onClick={() => move(i, -1)}>
                <ArrowLeft className="size-3" />
              </button>
              <button type="button" aria-label="Remove photo" className={small} onClick={() => props.onChange(list.filter((_, j) => j !== i))}>
                <X className="size-3" />
              </button>
              <button type="button" aria-label="Move later" className={small} disabled={i === list.length - 1} onClick={() => move(i, 1)}>
                <ArrowRight className="size-3" />
              </button>
            </div>
          </div>
        ))}
        {list.length < props.max && (
          <button
            type="button"
            aria-label="Add a photo"
            className="grid h-20 w-20 place-items-center rounded-lg border border-dashed border-line text-ink-muted hover:bg-canvas"
            onClick={() => setPicking(true)}
          >
            <ImagePlus className="size-5" />
          </button>
        )}
      </div>
      {picking && (
        <MediaPickerDialog
          clientId={props.clientId}
          websiteId={props.websiteId}
          kind="IMAGE"
          onPick={(file) => {
            props.onChange([...list, { mediaId: file.id, url: file.url }]);
            setPicking(false);
          }}
          onClose={() => setPicking(false)}
        />
      )}
    </div>
  );
}
