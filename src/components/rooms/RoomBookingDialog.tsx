import { useState } from "react";
import { Button } from "@heroui/react";
import { errorMessage } from "../../api/http.ts";
import { rupees, STATUS_LABEL, type RoomBooking, type RoomsApi } from "../../api/rooms.ts";
import CommonModal from "../ui/AppModal.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import TextAreaInput from "../ui/TextAreaInput.tsx";
import TextInput from "../ui/TextInput.tsx";
import RoomBookingEditDialog from "./RoomBookingEditDialog.tsx";
import RoomBookingPayments from "./RoomBookingPayments.tsx";

const day = (value: string) => new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const when = (value: string) => new Date(value).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

type RefundChoice = "FULL" | "PART" | "NONE";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[130px_1fr] gap-2 py-1.5 text-sm">
      <dt className="text-ink-muted">{label}</dt>
      <dd className="text-ink">{children}</dd>
    </div>
  );
}

/** One booking in full: check the guest in and out, edit it, take or refund money, or cancel it. */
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
  const [editing, setEditing] = useState(false);
  const [reason, setReason] = useState("");
  const [notifyGuest, setNotifyGuest] = useState(true);
  const [refundChoice, setRefundChoice] = useState<RefundChoice>(booking.netPaidPaise > 0 ? "FULL" : "NONE");
  const [refundAmount, setRefundAmount] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const canCancel = booking.status === "CONFIRMED" || booking.status === "PAYMENT_PENDING";
  const paid = booking.netPaidPaise;

  async function run(name: string, action: () => Promise<RoomBooking>, done?: string) {
    setBusy(name);
    setError(null);
    setNotice(null);
    try {
      onChanged(await action());
      if (done) setNotice(done);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  async function cancel() {
    if (!reason.trim()) return setError("Write why it is cancelled.");
    let refundPaise = 0;
    if (refundChoice === "FULL") refundPaise = paid;
    if (refundChoice === "PART") {
      const value = Number(refundAmount.trim());
      if (!/^\d+(\.\d{1,2})?$/.test(refundAmount.trim()) || value <= 0) return setError("Enter the amount to refund.");
      refundPaise = Math.round(value * 100);
      if (refundPaise > paid) return setError(`The guest has paid ${rupees(paid)}.`);
    }
    setBusy("cancel");
    setError(null);
    try {
      const result = await api.cancel(booking.id, { reason: reason.trim(), notifyGuest, refundPaise });
      onChanged(result.booking);
      setCancelling(false);
      if (result.warning) setError(result.warning);
      else setNotice(refundPaise ? `Cancelled and ${rupees(refundPaise)} refunded.` : "Cancelled.");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  const subtitle = `${STATUS_LABEL[booking.status]}${booking.source === "DESK" ? " · booked at the desk" : ""}`;

  return (
    <>
      <CommonModal
        isOpen={!editing}
        onClose={onClose}
        size="lg"
        title={`Booking ${booking.reference}`}
        subtitle={subtitle}
        primaryAction={
          cancelling
            ? { label: "Cancel booking", onPress: cancel, isPending: busy === "cancel", isDisabled: busy !== null }
            : canCancel
              ? { label: "Cancel this booking", onPress: () => setCancelling(true) }
              : undefined
        }
        secondaryAction={{ label: cancelling ? "Back" : "Close", onPress: cancelling ? () => setCancelling(false) : onClose }}
      >
        <div className="space-y-4">
          {error && <FormAlert status="danger">{error}</FormAlert>}
          {notice && <FormAlert status="success">{notice}</FormAlert>}
          {cancelling ? (
            <div className="space-y-3">
              <p className="text-sm text-ink-body">The rooms become free again.</p>
              <TextAreaInput name="reason" label="Reason" rows={3} value={reason} onChange={setReason} isRequired />
              {paid > 0 && (
                <fieldset className="space-y-2">
                  <legend className="mb-1 text-sm font-medium text-ink">Refund (the guest has paid {rupees(paid)})</legend>
                  {(
                    [
                      ["FULL", `Full refund, ${rupees(paid)}`],
                      ["PART", "Part refund"],
                      ["NONE", "No refund"],
                    ] as const
                  ).map(([value, label]) => (
                    <label key={value} className="flex items-center gap-2 text-sm">
                      <input type="radio" name="refundChoice" checked={refundChoice === value} onChange={() => setRefundChoice(value)} /> {label}
                    </label>
                  ))}
                  {refundChoice === "PART" && <TextInput name="refundAmount" label="Amount to refund (₹)" value={refundAmount} onChange={setRefundAmount} />}
                  <p className="text-xs text-ink-muted">Money paid online goes back through Razorpay. Money paid at the hotel is listed for you to give back.</p>
                </fieldset>
              )}
              {booking.guestEmail && booking.paidAt && (
                <label className="flex items-center gap-2 text-sm text-ink">
                  <input type="checkbox" checked={notifyGuest} onChange={(event) => setNotifyGuest(event.target.checked)} />
                  Email the guest that it is cancelled
                </label>
              )}
            </div>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                {booking.status === "CONFIRMED" && (
                  <Button size="sm" onPress={() => run("in", () => api.checkIn(booking.id), "Checked in.")} isPending={busy === "in"} isDisabled={busy !== null}>
                    Check in
                  </Button>
                )}
                {booking.status === "CHECKED_IN" && (
                  <>
                    <Button size="sm" onPress={() => run("out", () => api.checkOut(booking.id), "Checked out.")} isPending={busy === "out"} isDisabled={busy !== null}>
                      Check out
                    </Button>
                    <Button size="sm" variant="secondary" onPress={() => run("undo", () => api.undoCheckIn(booking.id), "Check-in undone.")} isPending={busy === "undo"} isDisabled={busy !== null}>
                      Undo check-in
                    </Button>
                  </>
                )}
                {booking.status !== "EXPIRED" && booking.status !== "PAYMENT_PENDING" && (
                  <Button size="sm" variant="secondary" onPress={() => setEditing(true)} isDisabled={busy !== null}>
                    Edit
                  </Button>
                )}
              </div>
              {booking.status === "CHECKED_IN" && booking.balancePaise > 0 && (
                <FormAlert status="warning">{rupees(booking.balancePaise)} is still due. Take it before the guest leaves.</FormAlert>
              )}
              <dl className="divide-y divide-line">
                <Row label="Stay">
                  {day(booking.checkIn)} → {day(booking.checkOut)} ({booking.nights} {booking.nights === 1 ? "night" : "nights"})
                  {booking.originalCheckOut && <span className="block text-xs text-ink-muted">Left early: booked until {day(booking.originalCheckOut)}</span>}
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
                {booking.guestEmail && <Row label="Email">{booking.guestEmail}</Row>}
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
                {booking.checkedInAt && <Row label="Checked in">{when(booking.checkedInAt)}</Row>}
                {booking.checkedOutAt && <Row label="Checked out">{when(booking.checkedOutAt)}</Row>}
                {booking.cancelledAt && (
                  <Row label="Cancelled">
                    {when(booking.cancelledAt)}
                    {booking.cancelReason && ` · ${booking.cancelReason}`}
                  </Row>
                )}
                {booking.staffNote && <Row label="Note">{booking.staffNote}</Row>}
              </dl>
            </>
          )}
        </div>
      </CommonModal>
      {editing && (
        <RoomBookingEditDialog
          api={api}
          booking={booking}
          onClose={() => setEditing(false)}
          onSaved={(saved) => {
            onChanged(saved);
            setEditing(false);
            setNotice("Booking updated.");
          }}
        />
      )}
    </>
  );
}
