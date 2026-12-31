import { useState } from "react";
import Allowed from "../../../auth/Allowed.tsx";
import { Button } from "@heroui/react";
import { Plus, Trash2 } from "lucide-react";
import { PAYMENT_METHODS, type InvoicePaymentMethod } from "../../../api/accounts.ts";
import type { Payment, PaymentInput } from "../../../api/accounts-books.ts";
import { errorMessage } from "../../../api/http.ts";
import { rupeesToPaise } from "../../shop/pos/pos-cart.ts";
import { formatInr } from "../../shop/shop-format.ts";
import CommonModal from "../../ui/AppModal.tsx";
import ConfirmDialog from "../../ui/ConfirmDialog.tsx";
import FormAlert from "../../ui/FormAlert.tsx";
import SelectInput from "../../ui/SelectInput.tsx";
import TextInput from "../../ui/TextInput.tsx";
import { formatDay, rupeeText, todayInIndia } from "../accounts-draft.ts";
import { Card, DateInput } from "../accounts-ui.tsx";

const methodLabel = (method: InvoicePaymentMethod) => PAYMENT_METHODS.find((option) => option.value === method)?.label ?? method;

/** Every payment of an invoice or purchase, and what is still due. Negative `duePaise`: money has to go back. */
export default function PaymentsCard({
  side,
  payments,
  duePaise,
  recordablePaise,
  onRecord,
  onRemove,
}: {
  /** "in": a customer pays you. "out": you pay a supplier. */
  side: "in" | "out";
  payments: Payment[];
  duePaise: number;
  /** What can be recorded when nothing counts as due yet (a purchase from before payments were kept). */
  recordablePaise?: number;
  onRecord: (input: PaymentInput) => Promise<void>;
  onRemove: (paymentId: string) => Promise<void>;
}) {
  const [recording, setRecording] = useState(false);
  const [removing, setRemoving] = useState<Payment | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const refund = duePaise < 0;
  const open = duePaise !== 0 ? Math.abs(duePaise) : (recordablePaise ?? 0);
  const refundText = side === "in" ? "to give back to the customer" : "to get back from the supplier";
  const refundButton = side === "in" ? "Money given back" : "Money received back";

  async function remove(payment: Payment) {
    setBusy(true);
    setError(null);
    try {
      await onRemove(payment.id);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
      setRemoving(null);
    }
  }

  return (
    <Card
      title="Payments"
      text={refund ? `${formatInr(-duePaise)} ${refundText}` : duePaise > 0 ? `${formatInr(duePaise)} still due` : recordablePaise ? "Not recorded for this purchase" : "Nothing due"}
      actions={
        open > 0 && (
          <Allowed to="accounts.edit">
<Button size="sm" variant={refund ? "outline" : "primary"} onPress={() => setRecording(true)}>
            {!refund && <Plus className="size-4" aria-hidden />} {refund ? refundButton : "Record payment"}
          </Button>
</Allowed>
        )
      }
    >
      {error && (
        <div className="px-5 pt-4">
          <FormAlert status="danger">{error}</FormAlert>
        </div>
      )}
      {payments.length === 0 ? (
        <p className="px-5 py-6 text-sm text-ink-muted">No payments yet.</p>
      ) : (
        <ul className="divide-y divide-line">
          {payments.map((payment) => (
            <li key={payment.id} className="flex items-center gap-4 px-5 py-3 text-sm">
              <span className="w-28 shrink-0 text-ink-muted">{formatDay(payment.paidOn)}</span>
              <span className="min-w-0 flex-1 truncate text-ink-body">
                {payment.amountPaise < 0 && `${refundButton} · `}
                {methodLabel(payment.method)}
                {payment.reference && ` · ${payment.reference}`}
                {payment.createdBy && <span className="text-ink-muted"> · {payment.createdBy}</span>}
              </span>
              <span className="font-medium tabular-nums text-ink">{payment.amountPaise < 0 ? `−${formatInr(-payment.amountPaise)}` : formatInr(payment.amountPaise)}</span>
              <Allowed to="accounts.delete">
<Button size="sm" variant="ghost" isIconOnly aria-label="Remove this payment" onPress={() => setRemoving(payment)}>
                <Trash2 className="size-4" aria-hidden />
              </Button>
</Allowed>
            </li>
          ))}
        </ul>
      )}
      {recording && (
        <PaymentDialog
          title={refund ? refundButton : "Record a payment"}
          maxPaise={open}
          refund={refund}
          onClose={() => setRecording(false)}
          onSave={async (input) => {
            await onRecord(input);
            setRecording(false);
          }}
        />
      )}
      <ConfirmDialog
        isOpen={removing !== null}
        title="Remove this payment?"
        confirmLabel="Remove"
        tone="danger"
        isPending={busy}
        onConfirm={() => removing && remove(removing)}
        onCancel={() => setRemoving(null)}
      >
        Use this for a payment recorded by mistake. The amount due changes back.
      </ConfirmDialog>
    </Card>
  );
}

function PaymentDialog({
  title,
  maxPaise,
  refund,
  onClose,
  onSave,
}: {
  title: string;
  maxPaise: number;
  refund: boolean;
  onClose: () => void;
  onSave: (input: PaymentInput) => Promise<void>;
}) {
  const [amount, setAmount] = useState(rupeeText(maxPaise));
  const [method, setMethod] = useState<InvoicePaymentMethod>("cash");
  const [reference, setReference] = useState("");
  const [paidOn, setPaidOn] = useState(todayInIndia());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const amountPaise = rupeesToPaise(amount);
  const amountError = !amountPaise ? (amount.trim() ? "Enter an amount" : undefined) : amountPaise > maxPaise ? `At most ${formatInr(maxPaise)}` : undefined;

  async function save() {
    if (!amountPaise) return;
    setSaving(true);
    setError(null);
    try {
      await onSave({ amountPaise, method, reference: reference.trim() || null, paidOn, refund });
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  return (
    <CommonModal
      isOpen
      onClose={onClose}
      size="sm"
      title={title}
      subtitle={`Up to ${formatInr(maxPaise)}. A part of it is fine too.`}
      primaryAction={{ label: "Save", onPress: save, isPending: saving, isDisabled: saving || !amountPaise || Boolean(amountError) || !paidOn }}
      secondaryAction={{ label: "Close", onPress: onClose }}
    >
      <div className="space-y-4">
        <TextInput label="Amount (₹)" name="amount" value={amount} onChange={setAmount} error={amountError} autoFocus />
        <SelectInput label="Paid by" value={method} onChange={setMethod} options={PAYMENT_METHODS} />
        <DateInput label="Date" value={paidOn} onChange={setPaidOn} max={todayInIndia()} />
        <TextInput label="Reference (optional)" name="reference" value={reference} onChange={setReference} placeholder="UPI or bank reference" />
        {error && <FormAlert status="danger">{error}</FormAlert>}
      </div>
    </CommonModal>
  );
}
