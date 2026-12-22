import { useState } from "react";
import type { AccountsApi, InvoiceDetail } from "../../../api/accounts.ts";
import { errorMessage } from "../../../api/http.ts";
import CommonModal from "../../ui/AppModal.tsx";
import FormAlert from "../../ui/FormAlert.tsx";
import TextInput from "../../ui/TextInput.tsx";

export default function CancelInvoiceDialog({
  api,
  invoice,
  onClose,
  onDone,
}: {
  api: AccountsApi;
  invoice: InvoiceDetail;
  onClose: () => void;
  onDone: (invoice: InvoiceDetail) => void;
}) {
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const paid = invoice.payments.length > 0;

  async function cancel() {
    setSaving(true);
    setError(null);
    try {
      onDone(await api.cancelInvoice(invoice.id, reason.trim() || null));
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
      title="Cancel this invoice?"
      subtitle="Its products go back into stock. The number isn't used again, and this can't be undone."
      subtitleClassName="whitespace-normal!"
      primaryAction={{ label: "Cancel invoice", onPress: cancel, isPending: saving, isDisabled: saving, tone: "danger" }}
      secondaryAction={{ label: "Close", onPress: onClose }}
    >
      <div className="space-y-4">
        {paid && <p className="text-sm text-ink-body">It has payments. After cancelling, record the money once you give it back.</p>}
        <TextInput label="Reason (optional)" name="reason" value={reason} onChange={setReason} />
        {error && <FormAlert status="danger">{error}</FormAlert>}
      </div>
    </CommonModal>
  );
}
