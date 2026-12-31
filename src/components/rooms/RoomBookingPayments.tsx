import { useMay } from "../../auth/use-may.ts";
import { useState } from "react";
import { Button } from "@heroui/react";
import { errorMessage } from "../../api/http.ts";
import { isStaying, METHOD_LABEL, rupees, type HotelPaymentMethod, type RoomBooking, type RoomsApi } from "../../api/rooms.ts";
import FormAlert from "../ui/FormAlert.tsx";
import SelectInput from "../ui/SelectInput.tsx";
import TextInput from "../ui/TextInput.tsx";

const METHOD_OPTIONS: { value: HotelPaymentMethod; label: string }[] = [
  { value: "CASH", label: "Cash" },
  { value: "UPI", label: "UPI" },
  { value: "CARD", label: "Card" },
  { value: "OTHER", label: "Other" },
];

const KIND_LABEL = { FULL: "Full payment", ADVANCE: "Advance", BALANCE: "Balance" } as const;
const REFUND_STATUS = { PENDING: "On its way", PROCESSED: "Refunded", FAILED: "Failed" } as const;
const REFUND_TONE = { PENDING: "bg-amber-100 text-amber-800", PROCESSED: "bg-emerald-100 text-emerald-800", FAILED: "bg-rose-100 text-rose-800" } as const;
const when = (value: string) => new Date(value).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

/** A booking's money: what is paid and due, every payment, and ways to take the rest (at the hotel or by link). */
export default function RoomBookingPayments({ api, booking, onChanged }: { api: RoomsApi; booking: RoomBooking; onChanged: (booking: RoomBooking) => void }) {
  const [adding, setAdding] = useState(false);
  // Refunds are the owner's.
  const { isStaff } = useMay();
  const [refunding, setRefunding] = useState(false);
  const [refundAmount, setRefundAmount] = useState("");
  const [refundNote, setRefundNote] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<HotelPaymentMethod>("CASH");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ status: "success" | "danger"; message: string } | null>(null);
  const due = isStaying(booking.status) && booking.balancePaise > 0;
  const refunded = booking.paidPaise - booking.netPaidPaise;

  function openRefund() {
    setRefundAmount(String((booking.extraPaidPaise || booking.netPaidPaise) / 100));
    setRefundNote("");
    setFeedback(null);
    setAdding(false);
    setRefunding(true);
  }

  async function refund() {
    const value = Number(refundAmount.trim());
    if (!/^\d+(\.\d{1,2})?$/.test(refundAmount.trim()) || value <= 0) {
      setFeedback({ status: "danger", message: "Enter the amount to refund." });
      return;
    }
    const amountPaise = Math.round(value * 100);
    if (amountPaise > booking.netPaidPaise) {
      setFeedback({ status: "danger", message: `The guest has paid ${rupees(booking.netPaidPaise)}.` });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const result = await api.refund(booking.id, { amountPaise, note: refundNote.trim() || null });
      onChanged(result.booking);
      setRefunding(false);
      setFeedback(result.warning ? { status: "danger", message: result.warning } : { status: "success", message: `${rupees(amountPaise)} refund started. The guest was emailed.` });
    } catch (err) {
      setFeedback({ status: "danger", message: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  async function givenBack(refundId: string) {
    setBusy(true);
    setFeedback(null);
    try {
      onChanged(await api.refundDone(booking.id, refundId));
    } catch (err) {
      setFeedback({ status: "danger", message: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  function openForm() {
    setAmount(String(booking.balancePaise / 100));
    setMethod("CASH");
    setNote("");
    setFeedback(null);
    setRefunding(false);
    setAdding(true);
  }

  async function save() {
    const rupeesValue = Number(amount.trim());
    if (!/^\d+(\.\d{1,2})?$/.test(amount.trim()) || rupeesValue <= 0) {
      setFeedback({ status: "danger", message: "Enter the amount received, e.g. 4704." });
      return;
    }
    const amountPaise = Math.round(rupeesValue * 100);
    if (amountPaise > booking.balancePaise) {
      setFeedback({ status: "danger", message: `Only ${rupees(booking.balancePaise)} is due.` });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      onChanged(await api.recordPayment(booking.id, { amountPaise, method, note: note.trim() || null }));
      setAdding(false);
      setFeedback({ status: "success", message: `${rupees(amountPaise)} saved.` });
    } catch (err) {
      setFeedback({ status: "danger", message: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  async function copyLink() {
    if (!booking.payLink) return;
    try {
      await navigator.clipboard.writeText(booking.payLink);
      setFeedback({ status: "success", message: "Pay link copied. Send it to the guest on WhatsApp or SMS." });
    } catch {
      setFeedback({ status: "danger", message: "Couldn't copy. Select the link below and copy it." });
    }
  }

  async function emailLink() {
    setBusy(true);
    setFeedback(null);
    try {
      await api.emailPayLink(booking.id);
      setFeedback({ status: "success", message: `Pay link emailed to ${booking.guestEmail}.` });
    } catch (err) {
      setFeedback({ status: "danger", message: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  if (booking.payments.length === 0 && booking.refunds.length === 0 && !due) return null;

  return (
    <section className="space-y-3 rounded-lg border border-line p-3">
      <div className={`grid gap-2 text-center text-sm ${refunded > 0 ? "grid-cols-4" : "grid-cols-3"}`}>
        <div>
          <div className="text-xs text-ink-muted">Total</div>
          <div className="font-semibold">{rupees(booking.totalPaise)}</div>
        </div>
        <div>
          <div className="text-xs text-ink-muted">Paid</div>
          <div className="font-semibold text-emerald-700">{rupees(booking.paidPaise)}</div>
        </div>
        {refunded > 0 && (
          <div>
            <div className="text-xs text-ink-muted">Refunded</div>
            <div className="font-semibold text-sky-700">{rupees(refunded)}</div>
          </div>
        )}
        <div>
          <div className="text-xs text-ink-muted">Balance due</div>
          <div className={`font-semibold ${due ? "text-amber-700" : ""}`}>{rupees(due ? booking.balancePaise : 0)}</div>
        </div>
      </div>

      {booking.payments.length > 0 && (
        <ul className="divide-y divide-line rounded-md border border-line text-sm">
          {booking.payments.map((payment) => (
            <li key={payment.id} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 px-3 py-2">
              <span>
                <span className="font-medium">{KIND_LABEL[payment.kind]}</span> · {METHOD_LABEL[payment.method]}
                <span className="block text-xs text-ink-muted">
                  {when(payment.paidAt)}
                  {payment.razorpayPaymentId && ` · ${payment.razorpayPaymentId}`}
                  {payment.recordedBy && ` · by ${payment.recordedBy}`}
                  {payment.note && ` · ${payment.note}`}
                </span>
              </span>
              <span className="font-medium">{rupees(payment.amountPaise)}</span>
            </li>
          ))}
        </ul>
      )}

      {booking.refunds.length > 0 && (
        <ul className="divide-y divide-line rounded-md border border-line text-sm">
          {booking.refunds.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3 py-2">
              <span>
                <span className="font-medium">Refund</span> · {item.method === "ONLINE" ? "Online (Razorpay)" : "Give back at the hotel"}
                <span className="block text-xs text-ink-muted">
                  {when(item.createdAt)}
                  {item.razorpayRefundId && ` · ${item.razorpayRefundId}`}
                  {item.recordedBy && ` · by ${item.recordedBy}`}
                  {item.note && ` · ${item.note}`}
                </span>
              </span>
              <span className="flex items-center gap-2">
                {!isStaff && item.method === "HOTEL" && item.status === "PENDING" ? (
                  <Button size="sm" variant="secondary" onPress={() => givenBack(item.id)} isDisabled={busy}>
                    Mark given back
                  </Button>
                ) : (
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${REFUND_TONE[item.status]}`}>{REFUND_STATUS[item.status]}</span>
                )}
                <span className="font-medium">−{rupees(item.amountPaise)}</span>
              </span>
            </li>
          ))}
        </ul>
      )}

      {booking.extraPaidPaise > 0 && !refunding && (
        <FormAlert status="warning">
          {isStaying(booking.status)
            ? `The guest has paid ${rupees(booking.extraPaidPaise)} more than this booking costs now.`
            : `${rupees(booking.extraPaidPaise)} paid on this booking hasn't been refunded.`}
        </FormAlert>
      )}

      {feedback && <FormAlert status={feedback.status}>{feedback.message}</FormAlert>}

      {!adding && !refunding && (due || (booking.netPaidPaise > 0 && !isStaff)) && (
        <div className="flex flex-wrap gap-2">
          {due && (
            <Button size="sm" onPress={openForm}>
              Mark balance paid
            </Button>
          )}
          {due && booking.payLink && (
            <>
              <Button size="sm" variant="secondary" onPress={copyLink}>
                Copy pay link
              </Button>
              <Button size="sm" variant="secondary" onPress={emailLink} isPending={busy} isDisabled={busy}>
                Email pay link
              </Button>
            </>
          )}
          {booking.netPaidPaise > 0 && !isStaff && (
            <Button size="sm" variant="secondary" onPress={openRefund}>
              Refund
            </Button>
          )}
        </div>
      )}
      {refunding && (
        <div className="space-y-3 rounded-md bg-surface-muted p-3">
          <p className="text-sm text-ink-body">
            The guest has paid {rupees(booking.netPaidPaise)}. Money paid online goes back through Razorpay; money paid at the hotel is listed for you to give back.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <TextInput name="refundAmount" label="Amount to refund (₹)" value={refundAmount} onChange={setRefundAmount} />
            <TextInput name="refundNote" label="Note" placeholder="Optional, e.g. one night less" value={refundNote} onChange={setRefundNote} />
          </div>
          <div className="flex gap-2">
            <Button size="sm" onPress={refund} isPending={busy} isDisabled={busy}>
              Refund
            </Button>
            <Button size="sm" variant="secondary" onPress={() => setRefunding(false)} isDisabled={busy}>
              Back
            </Button>
          </div>
        </div>
      )}
      {due && booking.payLink && !adding && <p className="break-all text-xs text-ink-muted">{booking.payLink}</p>}

      {adding && (
        <div className="space-y-3 rounded-md bg-surface-muted p-3">
          <p className="text-sm text-ink-body">Money the guest paid at the hotel.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <TextInput name="amount" label="Amount (₹)" value={amount} onChange={setAmount} />
            <SelectInput label="Paid by" value={method} onChange={setMethod} options={METHOD_OPTIONS} />
          </div>
          <TextInput name="note" label="Note" placeholder="Optional, e.g. receipt number" value={note} onChange={setNote} />
          <div className="flex gap-2">
            <Button size="sm" onPress={save} isPending={busy} isDisabled={busy}>
              Save payment
            </Button>
            <Button size="sm" variant="secondary" onPress={() => setAdding(false)} isDisabled={busy}>
              Back
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
