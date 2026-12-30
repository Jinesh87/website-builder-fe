import type { BookingFilter, RoomType } from "../../api/rooms.ts";
import SelectInput from "../ui/SelectInput.tsx";

const ALL = "ALL";

/** Room type and room number pickers for the bookings list. The numbers follow the chosen type. */
export default function RoomBookingFilters({ rooms, filter, onChange }: { rooms: RoomType[]; filter: BookingFilter; onChange: (patch: BookingFilter) => void }) {
  const types = [{ value: ALL, label: "All room types" }, ...rooms.map((type) => ({ value: type.id, label: type.name }))];
  const shown = filter.roomTypeId ? rooms.filter((type) => type.id === filter.roomTypeId) : rooms;
  const numbers = [{ value: ALL, label: "All rooms" }, ...shown.flatMap((type) => type.rooms.map((room) => ({ value: room.id, label: `Room ${room.number}` })))];
  if (!rooms.length) return null;
  return (
    <>
      <SelectInput
        ariaLabel="Room type"
        value={filter.roomTypeId ?? ALL}
        onChange={(value) => {
          const roomTypeId = value === ALL ? undefined : value;
          // A room of another type can't match any more.
          const keepRoom = filter.roomId && (!roomTypeId || rooms.find((type) => type.id === roomTypeId)?.rooms.some((room) => room.id === filter.roomId));
          onChange({ roomTypeId, roomId: keepRoom ? filter.roomId : undefined });
        }}
        options={types}
        className="min-w-44"
      />
      {numbers.length > 1 && (
        <SelectInput ariaLabel="Room number" value={filter.roomId ?? ALL} onChange={(value) => onChange({ roomId: value === ALL ? undefined : value })} options={numbers} className="min-w-32" />
      )}
    </>
  );
}
