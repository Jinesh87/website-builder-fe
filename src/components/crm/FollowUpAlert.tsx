import { AlarmClock } from "lucide-react";
import type { FollowUpFilter } from "../../api/crm.ts";

type Props = { overdue: number; today: number; active?: FollowUpFilter; onPick: (filter: FollowUpFilter | undefined) => void };

/** "3 follow-ups overdue · 2 due today": click to show those leads. */
export default function FollowUpAlert({ overdue, today, active, onPick }: Props) {
  if (!overdue && !today) return null;
  const chip = (filter: FollowUpFilter, text: string, tone: string) => (
    <button
      type="button"
      onClick={() => onPick(active === filter ? undefined : filter)}
      aria-pressed={active === filter}
      className={`rounded-full border px-2.5 py-0.5 text-sm font-medium ${tone} ${active === filter ? "ring-2 ring-offset-1" : "hover:opacity-80"}`}
    >
      {text}
    </button>
  );
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-sm text-ink">
      <AlarmClock className="size-4 text-amber-700" aria-hidden />
      <span>Follow-ups:</span>
      {overdue > 0 && chip("OVERDUE", `${overdue} overdue`, "border-rose-200 bg-rose-50 text-rose-700 ring-rose-300")}
      {today > 0 && chip("TODAY", `${today} due today`, "border-amber-200 bg-white text-amber-800 ring-amber-300")}
    </div>
  );
}
