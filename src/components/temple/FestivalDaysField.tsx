import { Plus, X } from "lucide-react";

const inputClass =
  "h-9 w-full rounded-lg border border-ed-border bg-surface px-3 text-sm text-ink shadow-ed-xs focus:border-ed-accent focus:outline-none focus:ring-2 focus:ring-ed-accent/15";

/** Shop → Festivals: the festival's other days (separate dates, not a range). Devotees sponsor any of them. */
export default function FestivalDaysField({ days, onChange }: { days: string[]; onChange: (days: string[]) => void }) {
  return (
    <div className="grid gap-1 text-xs font-medium text-ink">
      More days of this festival (optional; any dates, they need not be in a row)
      <div className="flex flex-wrap items-center gap-2">
        {days.map((day, i) => (
          <span key={i} className="flex items-center gap-1">
            <input
              type="date"
              aria-label={`Festival day ${i + 2}`}
              className={`${inputClass} w-40`}
              value={day}
              onChange={(e) => onChange(days.map((d, j) => (j === i ? e.target.value : d)))}
            />
            <button
              type="button"
              aria-label={`Remove day ${i + 2}`}
              onClick={() => onChange(days.filter((_, j) => j !== i))}
              className="grid size-8 place-items-center rounded-md text-ink-muted hover:bg-canvas hover:text-ed-danger"
            >
              <X className="size-4" />
            </button>
          </span>
        ))}
        {days.length < 30 ? (
          <button
            type="button"
            onClick={() => onChange([...days, ""])}
            className="flex h-9 items-center gap-1 rounded-lg border border-dashed border-ed-border px-3 text-sm text-ink hover:bg-canvas"
          >
            <Plus className="size-4" /> Add a day
          </button>
        ) : null}
      </div>
      <span className="font-normal text-ink-muted">The Sponsor button lets devotees tick which days they sponsor; the price is per day.</span>
    </div>
  );
}
