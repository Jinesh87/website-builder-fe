import { useEffect, useState } from "react";
import { errorMessage } from "../../api/http.ts";
import type { RoomBooking, RoomsApi } from "../../api/rooms.ts";
import type { RoomChoices } from "../../api/rooms-pricing.ts";
import CommonModal from "../ui/AppModal.tsx";
import FormAlert from "../ui/FormAlert.tsx";

/** Pick the rooms by number for one booking: each booked room type, its rooms, free ones selectable. */
export default function RoomNumbersDialog({ api, booking, onSaved, onClose }: { api: RoomsApi; booking: RoomBooking; onSaved: (booking: RoomBooking) => void; onClose: () => void }) {
  const [choices, setChoices] = useState<RoomChoices | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .roomChoices(booking.id)
      .then((data) => {
        setChoices(data);
        setPicked(data.types.flatMap((type) => type.rooms.filter((room) => room.current).map((room) => room.id)));
      })
      .catch((err) => setError(errorMessage(err)));
  }, [api, booking.id]);

  function toggle(typeId: string, roomId: string) {
    const type = choices!.types.find((item) => item.roomTypeId === typeId)!;
    if (picked.includes(roomId)) return setPicked(picked.filter((id) => id !== roomId));
    const ofType = picked.filter((id) => type.rooms.some((room) => room.id === id));
    // At the limit, the newest pick replaces the oldest of that type.
    setPicked(ofType.length >= type.needed ? [...picked.filter((id) => id !== ofType[0]), roomId] : [...picked, roomId]);
  }

  async function save() {
    setSaving(true);
    setError(null);
    try {
      onSaved(await api.setRooms(booking.id, picked));
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  return (
    <CommonModal
      isOpen
      onClose={onClose}
      size="lg"
      title={`Rooms for ${booking.reference}`}
      subtitle={`${booking.guestName} · ${booking.checkIn} → ${booking.checkOut}`}
      primaryAction={{ label: "Save rooms", onPress: save, isPending: saving, isDisabled: saving || !choices }}
      secondaryAction={{ label: "Cancel", onPress: onClose }}
    >
      <div className="space-y-4">
        {error && <FormAlert status="danger">{error}</FormAlert>}
        {!choices && !error && <p className="text-sm text-ink-muted">Loading rooms…</p>}
        {choices?.types.map((type) => {
          const count = picked.filter((id) => type.rooms.some((room) => room.id === id)).length;
          return (
            <div key={type.roomTypeId}>
              <p className="text-sm font-medium text-ink">
                {type.roomName} <span className="font-normal text-ink-muted">· {count} of {type.needed} chosen</span>
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {type.rooms.map((room) => {
                  const on = picked.includes(room.id);
                  const usable = room.free || on;
                  return (
                    <button
                      key={room.id}
                      type="button"
                      disabled={!usable}
                      onClick={() => toggle(type.roomTypeId, room.id)}
                      title={usable ? undefined : "Taken or blocked on these nights"}
                      className={`min-w-14 rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
                        on ? "border-primary bg-primary text-white" : usable ? "border-line bg-surface text-ink hover:border-primary" : "cursor-not-allowed border-line bg-gray-100 text-ink-muted line-through"
                      }`}
                    >
                      {room.number}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
        {choices && <p className="text-xs text-ink-muted">Crossed-out rooms are taken or blocked on some of these nights.</p>}
      </div>
    </CommonModal>
  );
}
