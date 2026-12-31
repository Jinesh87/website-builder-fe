import { CalendarDays, Columns3, List } from "lucide-react";

export type LeadViewMode = "list" | "board" | "calendar";

const VIEWS = [
  { value: "list", label: "List", icon: List },
  { value: "board", label: "Board", icon: Columns3 },
  { value: "calendar", label: "Calendar", icon: CalendarDays },
] as const;

/** List, Kanban board or follow-up calendar. */
export default function LeadViewTabs({ value, onChange }: { value: LeadViewMode; onChange: (view: LeadViewMode) => void }) {
  return (
    <div role="tablist" aria-label="View" className="flex gap-1 rounded-lg bg-canvas p-1">
      {VIEWS.map(({ value: key, label, icon: Icon }) => (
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
