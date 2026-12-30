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
  const [count, setCount] = useState("1");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const type = rooms.find((room) => room.id === roomTypeId);

  async function save() {
    const rooms = Number(count);
    if (!type) return setError("Choose the room type.");
    if (!from || !to) return setError("Choose the first and last night.");
    if (to < from) return setError("The last night can't be before the first.");
    if (!/^\d+$/.test(count.trim()) || rooms < 1 || rooms > type.roomCount) return setError(`Enter 1 to ${type.roomCount} rooms.`);
    setBusy(true);
    setError(null);
    try {
      onSaved(await api.block({ roomTypeId, from, to, rooms, reason: reason.trim() || null }));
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
        <SelectInput label="Room type" value={roomTypeId} onChange={setRoomTypeId} options={rooms.map((room) => ({ value: room.id, label: `${room.name} (${room.roomCount} rooms)` }))} />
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
        <TextInput name="rooms" label="How many rooms" value={count} onChange={setCount} description={type ? `Up to ${type.roomCount}` : undefined} />
        <TextInput name="reason" label="Reason" placeholder="e.g. Painting, AC repair" value={reason} onChange={setReason} />
        <p className="text-xs text-ink-muted">Rooms guests have already booked stay booked: you can only block rooms that are free on every one of these nights.</p>
      </div>
    </CommonModal>
  );
}
