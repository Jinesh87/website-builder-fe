import { useState } from "react";
import { PAYMENT_METHODS, type AccountsApi, type InvoiceDetail, type InvoicePaymentMethod } from "../../../api/accounts.ts";
import { errorMessage } from "../../../api/http.ts";
import CommonModal from "../../ui/AppModal.tsx";
import FormAlert from "../../ui/FormAlert.tsx";
import SelectInput from "../../ui/SelectInput.tsx";
import TextInput from "../../ui/TextInput.tsx";

export type InvoiceAction = "pay" | "unpay" | "email" | "cancel";

const TEXT: Record<InvoiceAction, { title: string; subtitle: string; button: string }> = {
  pay: { title: "Mark as paid", subtitle: "Record how the customer paid.", button: "Mark as paid" },
  unpay: { title: "Mark as unpaid?", subtitle: "Use this if the payment didn't arrive or was marked by mistake.", button: "Mark as unpaid" },
  email: { title: "Email the invoice", subtitle: "The customer gets the invoice as a PDF.", button: "Send" },
  cancel: {
    title: "Cancel this invoice?",
    subtitle: "Its products go back into stock. The number isn't used again, and this can't be undone.",
    button: "Cancel invoice",
  },
};

/** The small forms behind an invoice's buttons. */
export default function InvoiceActionDialog({
  api,
  invoice,
  action,
  onClose,
  onDone,
}: {
  api: AccountsApi;
  invoice: InvoiceDetail;
  action: InvoiceAction;
  onClose: () => void;
  onDone: (invoice: InvoiceDetail, message: string) => void;
}) {
  const [method, setMethod] = useState<InvoicePaymentMethod>("cash");
  const [text, setText] = useState(action === "email" ? (invoice.customer.email ?? "") : "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const value = text.trim() || null;

  async function run() {
    setSaving(true);
    setError(null);
    try {
      if (action === "pay") onDone(await api.setPayment(invoice.id, { method, reference: value }), "Marked as paid.");
      else if (action === "unpay") onDone(await api.setPayment(invoice.id, null), "Marked as unpaid.");
      else if (action === "cancel") onDone(await api.cancelInvoice(invoice.id, value), "Invoice cancelled. Its products are back in stock.");
      else {
        const { to } = await api.emailInvoice(invoice.id, value);
        onDone({ ...invoice, customer: { ...invoice.customer, email: invoice.customer.email ?? to } }, `Sent to ${to}.`);
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <CommonModal
      isOpen
      onClose={onClose}
      size="sm"
      title={TEXT[action].title}
      subtitle={TEXT[action].subtitle}
      subtitleClassName="whitespace-normal!"
      primaryAction={{
        label: TEXT[action].button,
        onPress: run,
        isPending: saving,
        isDisabled: saving || (action === "email" && !value),
        tone: action === "cancel" ? "danger" : "primary",
      }}
      secondaryAction={{ label: "Close", onPress: onClose }}
    >
      <div className="space-y-4">
        {action === "pay" && (
          <>
            <SelectInput label="Paid by" value={method} onChange={setMethod} options={PAYMENT_METHODS} />
            <TextInput label="Reference (optional)" name="reference" value={text} onChange={setText} placeholder="UPI or bank reference" />
          </>
        )}
        {action === "email" && <TextInput label="Send to" name="to" type="email" value={text} onChange={setText} autoFocus />}
        {action === "cancel" && <TextInput label="Reason (optional)" name="reason" value={text} onChange={setText} />}
        {error && <FormAlert status="danger">{error}</FormAlert>}
      </div>
    </CommonModal>
  );
}
