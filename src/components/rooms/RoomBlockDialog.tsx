import { useState } from "react";
import { errorMessage } from "../../api/http.ts";
import type { RoomBlock, RoomsApi, RoomType } from "../../api/rooms.ts";
import CommonModal from "../ui/AppModal.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import SelectInput from "../ui/SelectInput.tsx";
import TextInput from "../ui/TextInput.tsx";

const inputClass = "h-9 rounded-lg border border-line bg-surface px-3 text-sm text-ink";

/** Takes rooms out of sale for some nights (maintenance, painting, staff use). */
export default function RoomBlockDialog({
  api,
  rooms,
  initial,
  onSaved,
  onClose,
}: {
  api: RoomsApi;
  rooms: RoomType[];
  initial: { roomTypeId?: string; from: string };
  onSaved: (block: RoomBlock) => void;
  onClose: () => void;
}) {
  const [roomTypeId, setRoomTypeId] = useState(initial.roomTypeId ?? rooms[0]?.id ?? "");
  const [from, setFrom] = useState(initial.from);
  const [to, setTo] = useState(initial.from);
  const [picked, setPicked] = useState<string[]>([]);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const type = rooms.find((room) => room.id === roomTypeId);

  async function save() {
    if (!type) return setError("Choose the room type.");
    if (!from || !to) return setError("Choose the first and last night.");
    if (to < from) return setError("The last night can't be before the first.");
    if (!picked.length) return setError("Choose the rooms to block.");
    setBusy(true);
    setError(null);
    try {
      onSaved(await api.block({ roomTypeId, from, to, roomIds: picked, reason: reason.trim() || null }));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <CommonModal
      isOpen
      onClose={onClose}
      title="Block rooms"
      subtitle="Blocked rooms can't be booked on the website for these nights."
      primaryAction={{ label: "Block rooms", onPress: save, isPending: busy, isDisabled: busy || !type }}
      secondaryAction={{ label: "Cancel", onPress: onClose }}
    >
      <div className="space-y-3">
        {error && <FormAlert status="danger">{error}</FormAlert>}
        <SelectInput
          label="Room type"
          value={roomTypeId}
          onChange={(value) => {
            setRoomTypeId(value);
            setPicked([]);
          }} options={rooms.map((room) => ({ value: room.id, label: `${room.name} (${room.roomCount} rooms)` }))} />
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm font-medium text-ink">
            First night
            <input type="date" value={from} onChange={(event) => setFrom(event.target.value)} className={inputClass} />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-ink">
            Last night
            <input type="date" value={to} min={from} onChange={(event) => setTo(event.target.value)} className={inputClass} />
          </label>
        </div>
        <div>
          <p className="text-sm font-medium text-ink">Rooms</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {type?.rooms.map((room) => {
              const on = picked.includes(room.id);
              return (
                <button
                  key={room.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setPicked(on ? picked.filter((id) => id !== room.id) : [...picked, room.id])}
                  className={`min-w-14 rounded-lg border px-3 py-1.5 text-sm font-medium transition ${on ? "border-primary bg-primary text-white" : "border-line bg-surface text-ink hover:border-primary"}`}
                >
                  {room.number}
                </button>
              );
            })}
          </div>
        </div>
        <TextInput name="reason" label="Reason" placeholder="e.g. Painting, AC repair" value={reason} onChange={setReason} />
        <p className="text-xs text-ink-muted">Rooms guests have already booked stay booked: you can only block rooms that are free on every one of these nights.</p>
      </div>
    </CommonModal>
  );
}
