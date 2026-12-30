import { useState } from "react";
import { errorMessage } from "../../api/http.ts";
import { rupees, STATUS_LABEL, type RoomBooking, type RoomsApi } from "../../api/rooms.ts";
import CommonModal from "../ui/AppModal.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import TextAreaInput from "../ui/TextAreaInput.tsx";
import RoomBookingPayments from "./RoomBookingPayments.tsx";

const day = (value: string) => new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const when = (value: string) => new Date(value).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[130px_1fr] gap-2 py-1.5 text-sm">
      <dt className="text-ink-muted">{label}</dt>
      <dd className="text-ink">{children}</dd>
    </div>
  );
}

/** One booking in full, with a way to cancel it. */
export default function RoomBookingDialog({
  api,
  booking,
  onChanged,
  onClose,
}: {
  api: RoomsApi;
  booking: RoomBooking;
  onChanged: (booking: RoomBooking) => void;
  onClose: () => void;
}) {
  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState("");
  const [notifyGuest, setNotifyGuest] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canCancel = booking.status === "CONFIRMED" || booking.status === "PAYMENT_PENDING";

  async function cancel() {
    if (!reason.trim()) {
      setError("Write why it is cancelled.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      onChanged(await api.cancel(booking.id, reason.trim(), notifyGuest));
      setCancelling(false);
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
      size="lg"
      title={`Booking ${booking.reference}`}
      subtitle={STATUS_LABEL[booking.status]}
      primaryAction={
        cancelling
          ? { label: "Cancel booking", onPress: cancel, isPending: busy, isDisabled: busy }
          : canCancel
            ? { label: "Cancel this booking", onPress: () => setCancelling(true) }
            : undefined
      }
      secondaryAction={{ label: cancelling ? "Back" : "Close", onPress: cancelling ? () => setCancelling(false) : onClose }}
    >
      <div className="space-y-4">
        {error && <FormAlert status="danger">{error}</FormAlert>}
        {cancelling ? (
          <div className="space-y-3">
            <p className="text-sm text-ink-body">
              The rooms become free again. {booking.paidPaise > 0 ? `The ${rupees(booking.paidPaise)} paid is not refunded automatically: refund it from your Razorpay dashboard or in person.` : ""}
            </p>
            <TextAreaInput name="reason" label="Reason" rows={3} value={reason} onChange={setReason} isRequired />
            {booking.paidAt && (
              <label className="flex items-center gap-2 text-sm text-ink">
                <input type="checkbox" checked={notifyGuest} onChange={(event) => setNotifyGuest(event.target.checked)} />
                Email the guest that it is cancelled
              </label>
            )}
          </div>
        ) : (
          <>
            <dl className="divide-y divide-line">
              <Row label="Stay">
                {day(booking.checkIn)} → {day(booking.checkOut)} ({booking.nights} {booking.nights === 1 ? "night" : "nights"})
              </Row>
              <Row label="Guests">
                {booking.adults} {booking.adults === 1 ? "adult" : "adults"}
                {booking.children > 0 && `, ${booking.children} ${booking.children === 1 ? "child" : "children"}`}
              </Row>
              <Row label="Name">{booking.guestName}</Row>
              <Row label="Phone">
                <a href={`tel:${booking.guestPhone}`} className="underline">
                  {booking.guestPhone}
                </a>
              </Row>
              <Row label="Email">{booking.guestEmail}</Row>
              {booking.guestAddress && <Row label="Address">{booking.guestAddress}</Row>}
              {booking.requests && <Row label="Requests">{booking.requests}</Row>}
            </dl>
            <div className="rounded-lg border border-line">
              {booking.lines.map((line) => (
                <div key={`${line.roomTypeId}-${line.occupancy}`} className="flex justify-between gap-3 border-b border-line px-3 py-2 text-sm last:border-0">
                  <span>
                    {line.rooms} × {line.roomName} ({line.occupancy === "SINGLE" ? "single" : "double"}) · {rupees(line.ratePaise)} / night
                  </span>
                  <span className="font-medium">{rupees(line.amountPaise)}</span>
                </div>
              ))}
              <div className="flex justify-between px-3 py-1.5 text-sm text-ink-muted">
                <span>Tax {booking.taxBps / 100}%</span>
                <span>{rupees(booking.taxPaise)}</span>
              </div>
              <div className="flex justify-between border-t border-line px-3 py-2 text-sm font-semibold">
                <span>Total</span>
                <span>{rupees(booking.totalPaise)}</span>
              </div>
            </div>
            <RoomBookingPayments api={api} booking={booking} onChanged={onChanged} />
            <dl className="divide-y divide-line">
              <Row label="Booked">{when(booking.createdAt)}</Row>
              {booking.cancelledAt && <Row label="Cancelled">{when(booking.cancelledAt)}{booking.cancelReason && ` · ${booking.cancelReason}`}</Row>}
              {booking.refundPaise != null && <Row label="Refunded">{rupees(booking.refundPaise)}</Row>}
              {booking.staffNote && <Row label="Note">{booking.staffNote}</Row>}
            </dl>
          </>
        )}
      </div>
    </CommonModal>
  );
}
