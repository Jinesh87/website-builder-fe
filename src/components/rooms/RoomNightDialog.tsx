import { useEffect, useState } from "react";
import { Button, Spinner } from "@heroui/react";
import { errorMessage } from "../../api/http.ts";
import type { NightDetail, RoomsApi } from "../../api/rooms.ts";
import CommonModal from "../ui/AppModal.tsx";
import FormAlert from "../ui/FormAlert.tsx";

const day = (value: string) => new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const short = (value: string) => new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

/** Who is in on one night: booked rooms, rooms held while a guest pays, and blocks (which can be removed here). */
export default function RoomNightDialog({
  api,
  date,
  roomTypeId,
  roomName,
  onUnblocked,
  onClose,
}: {
  api: RoomsApi;
  date: string;
  /** Show only this room type. */
  roomTypeId?: string;
  roomName?: string;
  onUnblocked: () => void;
  onClose: () => void;
}) {
  const [night, setNight] = useState<NightDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    api
      .night(date)
      .then(setNight)
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [api, date]);

  async function unblock(blockId: string) {
    setBusy(blockId);
    setError(null);
    try {
      await api.unblock(blockId);
      setNight((current) => current && { ...current, blocks: current.blocks.filter((block) => block.id !== blockId) });
      onUnblocked();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  const bookings = night?.bookings.filter((item) => !roomTypeId || item.roomTypeId === roomTypeId) ?? [];
  const blocks = night?.blocks.filter((block) => !roomTypeId || block.roomTypeId === roomTypeId) ?? [];

  return (
    <CommonModal isOpen onClose={onClose} title={day(date)} subtitle={roomName ? `${roomName}: rooms taken this night` : "Rooms taken this night"} secondaryAction={{ label: "Close", onPress: onClose }}>
      <div className="space-y-4">
        {error && <FormAlert status="danger">{error}</FormAlert>}
        {!night ? (
          !error && <Spinner />
        ) : bookings.length === 0 && blocks.length === 0 ? (
          <p className="text-sm text-ink-body">{roomName ? `All ${roomName} rooms are free this night.` : "All rooms are free this night."}</p>
        ) : (
          <>
            {bookings.length > 0 && (
              <ul className="divide-y divide-line rounded-lg border border-line text-sm">
                {bookings.map((item, index) => (
                  <li key={`${item.id}-${index}`} className="flex items-baseline justify-between gap-3 px-3 py-2">
                    <span>
                      <span className="font-medium">{item.guestName}</span> · {item.rooms} × {item.roomName}
                      <span className="block text-xs text-ink-muted">
                        {item.reference} · {short(item.checkIn)} → {short(item.checkOut)}
                      </span>
                    </span>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${item.held ? "bg-amber-100 text-amber-800" : "bg-sky-100 text-sky-800"}`}>
                      {item.held ? "Paying now" : "Booked"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {blocks.length > 0 && (
              <ul className="divide-y divide-line rounded-lg border border-line text-sm">
                {blocks.map((block) => (
                  <li key={block.id} className="flex items-center justify-between gap-3 px-3 py-2">
                    <span>
                      <span className="font-medium">Blocked</span> · {block.rooms} × {block.roomName}
                      <span className="block text-xs text-ink-muted">
                        {short(block.from)} → {short(block.to)} nights{block.reason && ` · ${block.reason}`}
                      </span>
                    </span>
                    <Button size="sm" variant="secondary" onPress={() => unblock(block.id)} isPending={busy === block.id} isDisabled={busy !== null}>
                      Remove block
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </CommonModal>
  );
}
