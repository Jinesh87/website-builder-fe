import { Minus, Plus } from "lucide-react";
import { rupees, type DeskAvailability, type DeskGuest, type LineInput, type Occupancy, type StayInput } from "../../api/rooms.ts";
import TextInput from "../ui/TextInput.tsx";

const inputClass = "h-9 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink";
const OCCUPANCIES: { id: Occupancy; label: string }[] = [
  { id: "SINGLE", label: "Single" },
  { id: "DOUBLE", label: "Double" },
];

/** Room charges, tax and total for the picked lines, the same way the server prices them. */
export function priceOf(availability: DeskAvailability | null, lines: LineInput[]) {
  if (!availability) return { roomsPaise: 0, taxPaise: 0, totalPaise: 0 };
  let roomsPaise = 0;
  for (const line of lines) {
    const room = availability.rooms.find((item) => item.id === line.roomTypeId);
    if (!room) continue;
    roomsPaise += (line.occupancy === "DOUBLE" ? room.doublePaise : room.singlePaise) * line.rooms * availability.nights;
  }
  const taxPaise = Math.round((roomsPaise * availability.taxBps) / 10_000);
  return { roomsPaise, taxPaise, totalPaise: roomsPaise + taxPaise };
}

/** The advance on a total: rounded up to the rupee, like the server. */
export const advanceOf = (totalPaise: number, advanceBps: number) => Math.min(totalPaise, Math.max(100, Math.ceil((totalPaise * advanceBps) / 10_000 / 100) * 100));

/** Check-in, check-out, adults and children. */
export function StayFields({ stay, onChange, lockCheckIn = false, minDate }: { stay: StayInput; onChange: (stay: StayInput) => void; lockCheckIn?: boolean; minDate?: string }) {
  const set = (patch: Partial<StayInput>) => onChange({ ...stay, ...patch });
  const count = (value: string) => Math.max(0, Math.min(100, Number.parseInt(value, 10) || 0));
  return (
    <div className="grid gap-3 sm:grid-cols-4">
      <label className="flex flex-col gap-1 text-sm font-medium text-ink">
        Check-in
        <input type="date" value={stay.checkIn} min={minDate} disabled={lockCheckIn} onChange={(event) => set({ checkIn: event.target.value })} className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium text-ink">
        Check-out
        <input type="date" value={stay.checkOut} min={stay.checkIn} onChange={(event) => set({ checkOut: event.target.value })} className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium text-ink">
        Adults
        <input type="number" min={1} value={stay.adults} onChange={(event) => set({ adults: Math.max(1, count(event.target.value)) })} className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium text-ink">
        Children
        <input type="number" min={0} value={stay.children} onChange={(event) => set({ children: count(event.target.value) })} className={inputClass} />
      </label>
    </div>
  );
}

/** Each room type with its free rooms and rates, and +/− for single and double rooms. */
export function RoomLinesPicker({ availability, lines, onChange }: { availability: DeskAvailability; lines: LineInput[]; onChange: (lines: LineInput[]) => void }) {
  const countOf = (roomTypeId: string, occupancy: Occupancy) => lines.find((line) => line.roomTypeId === roomTypeId && line.occupancy === occupancy)?.rooms ?? 0;
  const usedOf = (roomTypeId: string) => lines.filter((line) => line.roomTypeId === roomTypeId).reduce((sum, line) => sum + line.rooms, 0);

  function step(roomTypeId: string, occupancy: Occupancy, by: number) {
    const next = lines.filter((line) => !(line.roomTypeId === roomTypeId && line.occupancy === occupancy));
    const rooms = Math.max(0, countOf(roomTypeId, occupancy) + by);
    if (rooms > 0) next.push({ roomTypeId, occupancy, rooms });
    onChange(next);
  }

  return (
    <ul className="divide-y divide-line rounded-lg border border-line">
      {availability.rooms.map((room) => {
        const used = usedOf(room.id);
        return (
          <li key={room.id} className="flex flex-wrap items-center justify-between gap-3 px-3 py-2.5">
            <div className="min-w-40">
              <div className="text-sm font-medium text-ink">{room.name}</div>
              <div className={`text-xs ${room.free === 0 ? "text-rose-700" : "text-ink-muted"}`}>
                {room.free === 0 ? "Full for these dates" : `${room.free} of ${room.roomCount} free`}
              </div>
            </div>
            <div className="flex flex-wrap gap-4">
              {OCCUPANCIES.map((occupancy) => {
                const value = countOf(room.id, occupancy.id);
                return (
                  <div key={occupancy.id} className="flex items-center gap-2 text-sm">
                    <span className="w-28 text-ink-body">
                      {occupancy.label} · {rupees(occupancy.id === "DOUBLE" ? room.doublePaise : room.singlePaise)}
                    </span>
                    <button
                      type="button"
                      aria-label={`One less ${occupancy.label.toLowerCase()} ${room.name}`}
                      className="grid size-7 place-items-center rounded-full border border-line disabled:opacity-30"
                      disabled={value === 0}
                      onClick={() => step(room.id, occupancy.id, -1)}
                    >
                      <Minus className="size-3.5" />
                    </button>
                    <span className="w-5 text-center font-semibold">{value}</span>
                    <button
                      type="button"
                      aria-label={`One more ${occupancy.label.toLowerCase()} ${room.name}`}
                      className="grid size-7 place-items-center rounded-full border border-line disabled:opacity-30"
                      disabled={used >= room.free}
                      onClick={() => step(room.id, occupancy.id, 1)}
                    >
                      <Plus className="size-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Name, mobile, email (optional at the desk), address and requests. */
export function GuestFields({ guest, onChange, emailRequired = false }: { guest: DeskGuest; onChange: (guest: DeskGuest) => void; emailRequired?: boolean }) {
  const set = (patch: Partial<DeskGuest>) => onChange({ ...guest, ...patch });
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <TextInput name="guestName" label="Guest name" value={guest.name} onChange={(name) => set({ name })} isRequired />
      <TextInput name="guestPhone" label="Mobile number" value={guest.phone} onChange={(phone) => set({ phone })} isRequired />
      <TextInput
        name="guestEmail"
        type="email"
        label="Email"
        description={emailRequired ? undefined : "Optional: for the confirmation and pay link"}
        value={guest.email ?? ""}
        onChange={(email) => set({ email })}
        isRequired={emailRequired}
      />
      <TextInput name="guestAddress" label="Address" description="Optional" value={guest.address ?? ""} onChange={(address) => set({ address })} />
      <div className="sm:col-span-2">
        <TextInput name="requests" label="Special requests" description="Optional" value={guest.requests ?? ""} onChange={(requests) => set({ requests })} />
      </div>
    </div>
  );
}
