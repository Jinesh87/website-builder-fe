import { useState } from "react";
import { Button } from "@heroui/react";
import { BedDouble, Pencil, Plus, Trash2 } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import { rupees, type RoomsApi, type RoomType, type RoomTypeInput } from "../../api/rooms.ts";
import ConfirmDialog from "../ui/ConfirmDialog.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import RoomTypeDialog from "./RoomTypeDialog.tsx";

type Dialog = { kind: "edit"; room: RoomType | null } | { kind: "remove"; room: RoomType } | null;

/** The hotel's room types as cards: add, change or remove one. */
export default function RoomTypesList({
  api,
  rooms,
  clientId,
  websiteId,
  onChange,
}: {
  api: RoomsApi;
  rooms: RoomType[];
  clientId: string;
  websiteId: string;
  onChange: (rooms: RoomType[]) => void;
}) {
  const [dialog, setDialog] = useState<Dialog>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function save(room: RoomType | null, input: RoomTypeInput) {
    onChange(room ? await api.updateType(room.id, input) : await api.createType(input));
    setNotice(room ? `${input.name} saved.` : `${input.name} added.`);
  }

  async function remove(room: RoomType) {
    setBusy(true);
    setError(null);
    try {
      const result = await api.removeType(room.id);
      onChange(result.rooms);
      setNotice(result.hidden ? `${room.name} has bookings, so it is hidden from the website instead of removed.` : `${room.name} removed.`);
      setDialog(null);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-body">Each room type is shown on the website with its photos, facilities and prices.</p>
        <Button onPress={() => setDialog({ kind: "edit", room: null })}>
          <Plus className="size-4" aria-hidden /> Add room type
        </Button>
      </div>
      {notice && <FormAlert status="success">{notice}</FormAlert>}
      {error && <FormAlert status="danger">{error}</FormAlert>}

      {rooms.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line p-10 text-center">
          <BedDouble className="mx-auto size-8 text-ink-muted" aria-hidden />
          <p className="mt-2 font-medium text-ink">No room types yet</p>
          <p className="mt-1 text-sm text-ink-body">Add your rooms, for example Deluxe AC Room, with how many you have and the price per night.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {rooms.map((room) => (
            <article key={room.id} className={`overflow-hidden rounded-xl border border-line bg-surface ${room.active ? "" : "opacity-60"}`}>
              <div className="aspect-[16/9] bg-surface-muted">
                {room.images[0] ? (
                  <img src={room.images[0]} alt="" className="size-full object-cover" />
                ) : (
                  <div className="grid size-full place-items-center text-ink-muted">
                    <BedDouble className="size-8" aria-hidden />
                  </div>
                )}
              </div>
              <div className="space-y-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-ink">{room.name}</h3>
                    <p className="text-sm text-ink-muted">
                      {room.kind === "AC" ? "AC" : "Non-AC"} · {room.roomCount} {room.roomCount === 1 ? "room" : "rooms"}
                      {room.rooms.length > 0 && (
                        <span className="block truncate text-xs" title={room.rooms.map((item) => item.number).join(", ")}>
                          {room.rooms.map((item) => item.number).join(", ")}
                        </span>
                      )}
                      {!room.active && " · Hidden"}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button isIconOnly size="sm" variant="ghost" aria-label={`Edit ${room.name}`} onPress={() => setDialog({ kind: "edit", room })}>
                      <Pencil className="size-4" aria-hidden />
                    </Button>
                    <Button isIconOnly size="sm" variant="ghost" aria-label={`Remove ${room.name}`} onPress={() => setDialog({ kind: "remove", room })}>
                      <Trash2 className="size-4" aria-hidden />
                    </Button>
                  </div>
                </div>
                <p className="text-sm text-ink">
                  Single {rupees(room.singlePaise)} · Double {rupees(room.doublePaise)} <span className="text-ink-muted">/ night</span>
                </p>
                {room.facilities.length > 0 && <p className="text-xs text-ink-muted">{room.facilities.join(" · ")}</p>}
              </div>
            </article>
          ))}
        </div>
      )}

      {dialog?.kind === "edit" && (
        <RoomTypeDialog room={dialog.room} clientId={clientId} websiteId={websiteId} onSave={(input) => save(dialog.room, input)} onClose={() => setDialog(null)} />
      )}
      <ConfirmDialog
        isOpen={dialog?.kind === "remove"}
        title={dialog?.kind === "remove" ? `Remove ${dialog.room.name}?` : ""}
        confirmLabel="Remove"
        tone="danger"
        isPending={busy}
        onConfirm={() => dialog?.kind === "remove" && remove(dialog.room)}
        onCancel={() => setDialog(null)}
      >
        It disappears from the website. If guests have booked it, it is hidden instead, so their bookings stay.
      </ConfirmDialog>
    </div>
  );
}
