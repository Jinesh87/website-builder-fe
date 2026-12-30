import type { RoomType } from "../../api/rooms.ts";

export const inputClass = "h-9 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink";
export const toRupees = (paise: number) => (paise ? String(paise / 100) : "");
export const toPaise = (value: string) => Math.round(Number(value) * 100);
export const isPrice = (value: string) => /^\d+(\.\d{1,2})?$/.test(value.trim());
export const shortDay = (value: string) => new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** "All room types", or the ones chosen. */
export function typesText(ids: string[], rooms: RoomType[]): string {
  if (!ids.length) return "All room types";
  return rooms
    .filter((room) => ids.includes(room.id))
    .map((room) => room.name)
    .join(", ");
}

/** Chips to pick room types; none picked means all of them. */
export function RoomTypePicker({ rooms, value, onChange, label = "Room types" }: { rooms: RoomType[]; value: string[]; onChange: (ids: string[]) => void; label?: string }) {
  const chip = (on: boolean) => `rounded-full border px-3 py-1 text-sm transition ${on ? "border-primary bg-primary text-white" : "border-line bg-surface text-ink hover:border-primary"}`;
  return (
    <div>
      <p className="text-sm font-medium text-ink">{label}</p>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        <button type="button" aria-pressed={!value.length} className={chip(!value.length)} onClick={() => onChange([])}>
          All
        </button>
        {rooms.map((room) => {
          const on = value.includes(room.id);
          return (
            <button key={room.id} type="button" aria-pressed={on} className={chip(on)} onClick={() => onChange(on ? value.filter((id) => id !== room.id) : [...value, room.id])}>
              {room.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-sm font-medium text-ink">
      {label}
      {children}
      {hint && !error && <span className="text-xs font-normal text-ink-muted">{hint}</span>}
      {error && <span className="text-xs font-normal text-danger">{error}</span>}
    </label>
  );
}
