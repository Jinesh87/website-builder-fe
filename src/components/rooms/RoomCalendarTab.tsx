import { useState } from "react";
import type { RoomsApi, RoomType } from "../../api/rooms.ts";
import RoomCalendarView from "./RoomCalendarView.tsx";
import RoomChartView from "./RoomChartView.tsx";

type View = "chart" | "availability";

/** Calendar tab: the room-by-room chart, or free rooms per type per night. */
export default function RoomCalendarTab({ api, rooms }: { api: RoomsApi; rooms: RoomType[] }) {
  const [view, setView] = useState<View>("chart");
  return (
    <div className="space-y-4">
      <div role="radiogroup" aria-label="Calendar view" className="inline-flex rounded-lg border border-line bg-surface p-0.5 text-sm">
        {(
          [
            ["chart", "Room chart"],
            ["availability", "Free rooms"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={view === value}
            onClick={() => setView(value)}
            className={`rounded-md px-3 py-1 transition ${view === value ? "bg-ink text-white" : "text-ink-muted hover:text-ink"}`}
          >
            {label}
          </button>
        ))}
      </div>
      {view === "chart" ? <RoomChartView api={api} /> : <RoomCalendarView api={api} rooms={rooms} />}
    </div>
  );
}
