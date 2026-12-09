import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import type { ProgrammeFund, ProgrammePeriod, ProgrammeProgress, TempleProgramme } from "../../api/temple-content.ts";
import { PERIOD_OPTIONS, periodKey, programmeFigure, programmePercent, rupees } from "./programme-period.ts";

const inputClass =
  "h-9 w-full rounded-lg border border-ed-border bg-surface px-3 text-sm text-ink placeholder:text-ink-muted/50 shadow-ed-xs focus:border-ed-accent focus:outline-none focus:ring-2 focus:ring-ed-accent/15";
const labelClass = "grid gap-1 text-xs font-medium text-ink";
const iconButton = "grid size-8 place-items-center rounded-md text-ink-muted hover:bg-canvas hover:text-ink disabled:opacity-30";
const number = (value: string) => Math.max(0, Number(value) || 0);

type Props = {
  programme: TempleProgramme;
  funds: ProgrammeFund[];
  /** Saved progress for this programme's fund and period; null when manual or not saved yet. */
  progress: ProgrammeProgress | null;
  first: boolean;
  last: boolean;
  onEdit: (patch: Partial<TempleProgramme>) => void;
  onMove: (delta: -1 | 1) => void;
  onRemove: () => void;
};

/** One community programme: typed by hand, or filled automatically from a donation fund. */
export default function TempleProgrammeCard({ programme, funds, progress, first, last, onEdit, onMove, onRemove }: Props) {
  const linked = Boolean(programme.fundId);
  const key = periodKey(programme.period);
  const offline = programme.offline[key] ?? 0;
  const inUnits = programme.perUnit > 0;
  // Online donations come from the server; offline cash and ₹-per-unit apply as you type.
  const online = progress?.onlineRupees ?? 0;
  const total = online + offline;
  const done = linked ? (inUnits ? Math.floor(total / programme.perUnit) : total) : programme.done;
  const shown = { ...programme, done };
  const periodWord = PERIOD_OPTIONS.find((o) => o.value === programme.period)?.short ?? "";

  return (
    <section className="space-y-3 rounded-xl border border-line bg-surface p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-ink">{programme.title || "New programme"}</span>
        <div className="flex">
          <button type="button" className={iconButton} aria-label="Move up" disabled={first} onClick={() => onMove(-1)}>
            <ArrowUp className="size-4" />
          </button>
          <button type="button" className={iconButton} aria-label="Move down" disabled={last} onClick={() => onMove(1)}>
            <ArrowDown className="size-4" />
          </button>
          <button type="button" className={`${iconButton} hover:text-ed-danger`} aria-label={`Remove ${programme.title || "programme"}`} onClick={onRemove}>
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className={labelClass}>
          Programme
          <input className={inputClass} maxLength={80} value={programme.title} placeholder="Annadanam" onChange={(e) => onEdit({ title: e.target.value })} />
        </label>
        <label className={labelClass}>
          Description
          <input
            className={inputClass}
            maxLength={200}
            value={programme.description}
            placeholder="Free noon meal for devotees and families in need."
            onChange={(e) => onEdit({ description: e.target.value })}
          />
        </label>
      </div>

      <label className={labelClass}>
        Progress
        <select className={inputClass} value={programme.fundId} onChange={(e) => onEdit({ fundId: e.target.value })}>
          <option value="">Typed by hand (update “Done” yourself)</option>
          {funds.map((fund) => (
            <option key={fund.id} value={fund.id}>
              Automatic from donations to “{fund.name}”
            </option>
          ))}
        </select>
      </label>

      {linked ? (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className={labelClass}>
              Period
              <select className={inputClass} value={programme.period} onChange={(e) => onEdit({ period: e.target.value as ProgrammePeriod })}>
                {PERIOD_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <label className={labelClass}>
              Count in
              <select className={inputClass} value={inUnits ? "units" : "rupees"} onChange={(e) => onEdit({ perUnit: e.target.value === "units" ? 50 : 0 })}>
                <option value="rupees">Rupees raised (₹)</option>
                <option value="units">Units, e.g. meals (₹ per unit)</option>
              </select>
            </label>
            {inUnits ? (
              <label className={labelClass}>
                ₹ per unit
                <input type="number" min={1} className={inputClass} value={programme.perUnit} onChange={(e) => onEdit({ perUnit: Math.max(1, number(e.target.value)) })} />
              </label>
            ) : (
              <span />
            )}
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className={labelClass}>
              Target {inUnits ? "(units)" : "(₹)"} {periodWord}
              <input type="number" min={0} className={inputClass} value={programme.target} onChange={(e) => onEdit({ target: number(e.target.value) })} />
            </label>
            <label className={labelClass}>
              Offline cash {periodWord} (₹)
              <input
                type="number"
                min={0}
                className={inputClass}
                value={offline}
                onChange={(e) => onEdit({ offline: { ...programme.offline, [key]: number(e.target.value) } })}
              />
            </label>
            <label className={labelClass}>
              Words after the figures
              <input
                className={inputClass}
                maxLength={60}
                value={programme.unit}
                placeholder={inUnits ? "meals this month" : "raised this month"}
                onChange={(e) => onEdit({ unit: e.target.value })}
              />
            </label>
          </div>
          <p className="text-xs text-ink-muted">
            {progress
              ? `Online ${rupees(online)} from ${progress.donations} paid donation${progress.donations === 1 ? "" : "s"} + offline ${rupees(offline)} = ${rupees(total)} ${periodWord}.`
              : "Save to count the paid donations to this fund."}{" "}
            Counter or POS sales of the fund are included; unpaid, cancelled and refunded ones are not.
          </p>
        </>
      ) : (
        <div className="grid gap-3 sm:grid-cols-3">
          <label className={labelClass}>
            Done
            <input type="number" min={0} className={inputClass} value={programme.done} onChange={(e) => onEdit({ done: number(e.target.value) })} />
          </label>
          <label className={labelClass}>
            Target
            <input type="number" min={0} className={inputClass} value={programme.target} onChange={(e) => onEdit({ target: number(e.target.value) })} />
          </label>
          <label className={labelClass}>
            Unit
            <input className={inputClass} maxLength={60} value={programme.unit} placeholder="meals this month" onChange={(e) => onEdit({ unit: e.target.value })} />
          </label>
        </div>
      )}

      <div>
        <div className="h-2.5 overflow-hidden rounded-full bg-canvas">
          <div className="h-full rounded-full bg-emerald-700" style={{ width: `${programmePercent(shown)}%` }} />
        </div>
        <p className="mt-1 text-xs text-ink-muted">
          On the site: “{programmeFigure(shown, linked && !inUnits)}” · {programmePercent(shown)}%
        </p>
      </div>
    </section>
  );
}
