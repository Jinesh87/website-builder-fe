import SelectInput from "../ui/SelectInput.tsx";
import { indiaDate, REPORT_RANGES } from "./report-range.ts";

const INPUT = "h-9 rounded-lg border border-line bg-surface px-3 text-sm text-ink";

type Props = {
  label: string;
  range: string;
  from: string;
  to: string;
  onRange: (range: string) => void;
  onFrom: (day: string) => void;
  onTo: (day: string) => void;
};

/** A range menu, with From and To dates when "Pick dates" is chosen. Sits in the filter row above a report. */
export default function ReportRangePicker({ label, range, from, to, onRange, onFrom, onTo }: Props) {
  return (
    <>
      <div className="w-44">
        <SelectInput label={label} value={range} onChange={onRange} options={REPORT_RANGES} />
      </div>
      {range === "custom" && (
        <>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
            From
            <input type="date" className={INPUT} value={from} max={to} onChange={(event) => event.target.value && onFrom(event.target.value)} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
            To
            <input type="date" className={INPUT} value={to} min={from} max={indiaDate()} onChange={(event) => event.target.value && onTo(event.target.value)} />
          </label>
        </>
      )}
    </>
  );
}
