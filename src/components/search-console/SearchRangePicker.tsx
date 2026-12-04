import { useState } from "react";
import type { SearchRange } from "../../api/search-console.ts";
import { RANGE_PRESETS, presetRange, type RangePresetId } from "./search-range.ts";

const inputClass = "h-9 rounded-lg border border-line bg-surface px-2.5 text-sm text-ink";

/** Date-range filter: quick presets or custom from/to dates (Google keeps 16 months). */
export default function SearchRangePicker({ value, onChange }: { value: SearchRange; onChange: (range: SearchRange) => void }) {
  const [preset, setPreset] = useState<RangePresetId>("28");
  const [custom, setCustom] = useState<SearchRange>(value);
  const today = presetRange(1).to;
  const oldest = presetRange(486).from;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        aria-label="Date range"
        className={inputClass}
        value={preset}
        onChange={(event) => {
          const id = event.target.value as RangePresetId;
          setPreset(id);
          const found = RANGE_PRESETS.find((item) => item.id === id);
          if (found) onChange(presetRange(found.days));
          else setCustom(value);
        }}
      >
        {RANGE_PRESETS.map((item) => (
          <option key={item.id} value={item.id}>
            {item.label}
          </option>
        ))}
        <option value="custom">Custom dates</option>
      </select>
      {preset === "custom" && (
        <>
          <input
            type="date"
            aria-label="From"
            className={inputClass}
            min={oldest}
            max={custom.to}
            value={custom.from}
            onChange={(event) => setCustom({ ...custom, from: event.target.value })}
          />
          <span className="text-sm text-ink-muted">to</span>
          <input
            type="date"
            aria-label="To"
            className={inputClass}
            min={custom.from}
            max={today}
            value={custom.to}
            onChange={(event) => setCustom({ ...custom, to: event.target.value })}
          />
          <button
            type="button"
            className="h-9 rounded-lg bg-brand px-3 text-sm font-medium text-white disabled:opacity-50"
            disabled={!custom.from || !custom.to || custom.from > custom.to}
            onClick={() => onChange(custom)}
          >
            Apply
          </button>
        </>
      )}
    </div>
  );
}
