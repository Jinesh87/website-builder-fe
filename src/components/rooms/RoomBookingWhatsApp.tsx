import { ROOM_MESSAGE_LABEL } from "../../api/room-whatsapp.ts";
import type { RoomBooking } from "../../api/rooms.ts";

const STATUS = {
  SENT: { label: "Sent", tone: "text-ink-muted" },
  DELIVERED: { label: "Delivered", tone: "text-emerald-700" },
  READ: { label: "Read", tone: "text-emerald-700" },
  FAILED: { label: "Failed", tone: "text-rose-700" },
} as const;

const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/** WhatsApp updates sent for one booking, with Meta's delivery status. Hidden when the guest didn't ask and none went. */
export default function RoomBookingWhatsApp({ booking }: { booking: RoomBooking }) {
  const messages = booking.whatsappMessages ?? [];
  if (!booking.whatsappUpdates && messages.length === 0) return null;
  return (
    <section className="rounded-lg border border-line p-3">
      <h3 className="text-sm font-semibold text-ink">WhatsApp updates</h3>
      {!booking.whatsappUpdates && <p className="mt-0.5 text-xs text-ink-muted">Turned off: the guest replied STOP, or it was unticked.</p>}
      {messages.length === 0 ? (
        <p className="mt-1 text-xs text-ink-muted">None sent yet. They go out with the emails, plus a reminder the day before check-in.</p>
      ) : (
        <ul className="mt-2 space-y-1.5 text-sm">
          {messages.map((message) => (
            <li key={message.id} className="flex items-start justify-between gap-3">
              <span className="text-ink-body">
                {ROOM_MESSAGE_LABEL[message.kind] ?? message.kind} <span className="text-xs text-ink-muted">· {when(message.sentAt)}</span>
                {message.error && <span className="block text-xs text-rose-700">{message.error}</span>}
              </span>
              <span className={`shrink-0 text-xs font-medium ${STATUS[message.status].tone}`}>{STATUS[message.status].label}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
