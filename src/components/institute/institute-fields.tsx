import { useState } from "react";
import { ImagePlus, X } from "lucide-react";
import type { InstituteImage } from "../../api/institute.ts";
import MediaPickerDialog from "../media/MediaPickerDialog.tsx";

export const inputClass =
  "h-9 w-full rounded-lg border border-ed-border bg-surface px-3 text-sm text-ink placeholder:text-ink-muted/50 shadow-ed-xs focus:border-ed-accent focus:outline-none focus:ring-2 focus:ring-ed-accent/15";
export const areaClass = `${inputClass} h-auto min-h-20 py-2`;
export const labelClass = "grid gap-1 text-xs font-medium text-ink";

export const inr = (rupees: number) => `₹${Math.round(rupees).toLocaleString("en-IN")}`;

export function TextField(props: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; max?: number; type?: string }) {
  return (
    <label className={labelClass}>
      {props.label}
      <input
        type={props.type ?? "text"}
        className={inputClass}
        maxLength={props.max ?? 160}
        value={props.value}
        placeholder={props.placeholder}
        onChange={(e) => props.onChange(e.target.value)}
      />
    </label>
  );
}

/** Whole rupees / counts; empty reads as 0. */
export function NumberField(props: { label: string; value: number; onChange: (v: number) => void; hint?: string; max?: number }) {
  return (
    <label className={labelClass}>
      {props.label}
      <input
        type="number"
        min={0}
        max={props.max ?? 10_000_000}
        step={1}
        inputMode="numeric"
        className={inputClass}
        value={Number.isFinite(props.value) ? String(props.value) : ""}
        onChange={(e) => props.onChange(Math.max(0, Math.floor(Number(e.target.value) || 0)))}
      />
      {props.hint && <span className="font-normal text-ink-muted">{props.hint}</span>}
    </label>
  );
}

/** A list edited one item per line. */
export function LinesField(props: { label: string; value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  return (
    <label className={labelClass}>
      {props.label} <span className="font-normal text-ink-muted">One per line.</span>
      <textarea
        className={areaClass}
        value={props.value.join("\n")}
        placeholder={props.placeholder}
        onChange={(e) => props.onChange(e.target.value.split("\n"))}
      />
    </label>
  );
}

/** Photo from the media library (upload or pick). */
export function ImageField(props: { clientId: string; websiteId: string; value: InstituteImage; onChange: (v: InstituteImage) => void }) {
  const [picking, setPicking] = useState(false);
  const { url } = props.value;
  return (
    <div className={labelClass}>
      Photo
      <div className="flex items-center gap-3">
        {url ? (
          <img src={url} alt="" className="h-20 w-28 rounded-lg border border-line object-cover" />
        ) : (
          <div className="grid h-20 w-28 place-items-center rounded-lg border border-dashed border-line text-ink-muted">
            <ImagePlus className="size-5" />
          </div>
        )}
        <div className="flex gap-2">
          <button type="button" className="rounded-md border border-line px-3 py-1.5 text-sm text-ink hover:bg-canvas" onClick={() => setPicking(true)}>
            {url ? "Change photo" : "Choose photo"}
          </button>
          {url && (
            <button
              type="button"
              aria-label="Remove photo"
              className="grid size-8 place-items-center rounded-md text-ink-muted hover:bg-canvas hover:text-ed-danger"
              onClick={() => props.onChange({ mediaId: null, url: "" })}
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </div>
      {picking && (
        <MediaPickerDialog
          clientId={props.clientId}
          websiteId={props.websiteId}
          kind="IMAGE"
          onPick={(file) => {
            props.onChange({ mediaId: file.id, url: file.url });
            setPicking(false);
          }}
          onClose={() => setPicking(false)}
        />
      )}
    </div>
  );
}
