import { BarChart3, CalendarDays, Columns3, List } from "lucide-react";

export type LeadViewMode = "list" | "board" | "calendar" | "reports";

const VIEWS = [
  { value: "list", label: "List", icon: List },
  { value: "board", label: "Board", icon: Columns3 },
  { value: "calendar", label: "Calendar", icon: CalendarDays },
  { value: "reports", label: "Reports", icon: BarChart3 },
] as const;

/** List, Kanban board, follow-up calendar, and Reports for managers. */
export default function LeadViewTabs({ value, onChange, reports }: { value: LeadViewMode; onChange: (view: LeadViewMode) => void; reports: boolean }) {
  return (
    <div role="tablist" aria-label="View" className="flex gap-1 rounded-lg bg-canvas p-1">
      {VIEWS.filter((view) => reports || view.value !== "reports").map(({ value: key, label, icon: Icon }) => (
        <button
          key={key}
          type="button"
          role="tab"
          aria-selected={value === key}
          onClick={() => onChange(key)}
          className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm ${value === key ? "bg-surface font-semibold text-ink shadow-xs" : "text-ink-muted hover:text-ink"}`}
        >
          <Icon className="size-4" aria-hidden /> {label}
        </button>
      ))}
    </div>
  );
}
