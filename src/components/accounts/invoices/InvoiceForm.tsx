import { useState } from "react";
import { Button } from "@heroui/react";
import type { AccountsApi, AccountsSettings, InvoiceDetail } from "../../../api/accounts.ts";
import { errorMessage } from "../../../api/http.ts";
import FormAlert from "../../ui/FormAlert.tsx";
import TextAreaInput from "../../ui/TextAreaInput.tsx";
import { BackButton, Card } from "../accounts-ui.tsx";
import SaleLinesCard from "../documents/SaleLinesCard.tsx";
import { useSaleLines } from "../documents/use-sale-lines.ts";
import BillPaymentFields, { useBillPayment } from "../payments/BillPaymentFields.tsx";
import BillPartyFields from "../people/BillPartyFields.tsx";
import { personDetails, useBillParty } from "../people/use-bill-party.tsx";

/** A new invoice: who it's for, what was sold, and whether it's paid already. */
export default function InvoiceForm({
  api,
  settings,
  onBack,
  onCreated,
}: {
  api: AccountsApi;
  settings: AccountsSettings;
  onBack: () => void;
  onCreated: (invoice: InvoiceDetail) => void;
}) {
  const customer = useBillParty(api, "customer");
  const lines = useSaleLines();
  const payment = useBillPayment(lines.totalPaise);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ready = customer.details.name.trim() !== "" && lines.ready && !payment.error;

  async function create() {
    if (!ready) return;
    setSaving(true);
    setError(null);
    try {
      const party = await customer.settle();
      if (!party) return;
      onCreated(
        await api.createInvoice({
          customerId: party.partyId,
          saveCustomer: party.save,
          customer: personDetails(customer.details),
          items: lines.items(),
          discount: lines.off.discount,
          note: note.trim() || null,
          payment: payment.payment,
        }),
      );
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <BackButton label="Invoices" onPress={onBack} />
      {!settings.business.gstin && (
        <FormAlert status="warning">Your GSTIN isn't set, so it won't be on the invoice. Add it under Accounts → Settings.</FormAlert>
      )}
      <Card title="Customer" text={`This will be invoice ${settings.nextInvoiceLabel}.`}>
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <BillPartyFields api={api} kind="customer" state={customer} />
        </div>
      </Card>
      <SaleLinesCard
        api={api}
        lines={lines}
        typedDefaults={{ gstPercent: settings.defaultGstPercent, priceIncludesGst: settings.defaultPriceIncludesGst }}
        text="Change a price here to charge something different on this invoice only."
      />
      <Card title="Payment and note">
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <BillPaymentFields state={payment} />
          <div className="sm:col-span-2">
            <TextAreaInput label="Note on the invoice (optional)" name="note" rows={2} value={note} onChange={setNote} placeholder="Bank details, warranty, thank you…" />
          </div>
        </div>
      </Card>

      {error && <FormAlert status="danger">{error}</FormAlert>}
      <div className="flex items-center gap-3">
        <Button onPress={() => void create()} isDisabled={!ready || saving} isPending={saving}>
          Create invoice
        </Button>
        <p className="text-sm text-ink-muted">Products are taken out of stock. An invoice can't be edited later, only cancelled.</p>
      </div>
      {customer.dialog}
    </div>
  );
}
