import { useState } from "react";
import { Button } from "@heroui/react";
import { Eye } from "lucide-react";
import type { AccountsApi, AccountsSettings, InvoiceDetail } from "../../../api/accounts.ts";
import { errorMessage } from "../../../api/http.ts";
import FormAlert from "../../ui/FormAlert.tsx";
import TextAreaInput from "../../ui/TextAreaInput.tsx";
import { formatInr } from "../../shop/shop-format.ts";
import { addDays, dayInIndia, todayInIndia } from "../accounts-draft.ts";
import SettingsLink, { SettingsHints } from "../SettingsLink.tsx";
import PreviewDialog from "../documents/PreviewDialog.tsx";
import { BackButton, Card, DateInput } from "../accounts-ui.tsx";
import SaleLinesCard from "../documents/SaleLinesCard.tsx";
import { useSaleLines } from "../documents/use-sale-lines.ts";
import { dueText, goneItems, heldStock, savedInvoiceDiscount, savedInvoiceLines } from "./invoice-draft.ts";
import BillPaymentFields, { useBillPayment } from "../payments/BillPaymentFields.tsx";
import BillPartyFields from "../people/BillPartyFields.tsx";
import { EMPTY_PERSON, personDetails, personDraft, useBillParty } from "../people/use-bill-party.tsx";

/**
 * A new invoice: who it's for, what was sold, and whether it's paid already. With `invoice`, changes to that one:
 * same number, and its payments stay as they are.
 */
export default function InvoiceForm({
  api,
  settings,
  invoice = null,
  onBack,
  onSaved,
}: {
  api: AccountsApi;
  settings: AccountsSettings;
  invoice?: InvoiceDetail | null;
  onBack: () => void;
  onSaved: (invoice: InvoiceDetail) => void;
}) {
  const customer = useBillParty(api, "customer", {
    partyId: invoice?.customerId ?? null,
    details: invoice ? personDraft(invoice.customer) : EMPTY_PERSON,
  });
  const lines = useSaleLines(
    invoice ? { lines: savedInvoiceLines(invoice), discount: savedInvoiceDiscount(invoice) } : undefined,
    true,
    invoice ? heldStock(invoice) : {},
  );
  const payment = useBillPayment(lines.totalPaise);
  const [note, setNote] = useState(invoice?.note ?? "");
  const invoiceDay = invoice ? dayInIndia(invoice.createdAt) : todayInIndia();
  // An invoice from before due dates starts without one.
  const [dueOn, setDueOn] = useState(invoice ? (invoice.dueOn ?? "") : addDays(invoiceDay, settings.paymentTermsDays));
  const [terms, setTerms] = useState((invoice ? invoice.terms : settings.invoiceTerms) ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewing, setPreviewing] = useState(false);
  const ready = customer.details.name.trim() !== "" && lines.ready && (invoice !== null || !payment.error);
  const gone = invoice ? goneItems(invoice) : [];
  const paidPaise = invoice ? invoice.payments.reduce((sum, row) => sum + row.amountPaise, 0) : 0;

  const formInput = (party: { partyId: string | null; save: boolean }) => ({
    customerId: party.partyId,
    saveCustomer: party.save,
    customer: personDetails(customer.details),
    items: lines.items(),
    discount: lines.off.discount,
    note: note.trim() || null,
    dueOn: dueOn || null,
    terms: terms.trim() || null,
  });

  /** The invoice as it will print; the customer isn't added to the list by a preview. */
  function preview(): Promise<string> {
    const input = formInput({ partyId: customer.partyId, save: false });
    return invoice ? api.previewInvoiceChange(invoice.id, input) : api.previewInvoice({ ...input, payment: payment.payment });
  }

  async function save() {
    if (!ready) return;
    setSaving(true);
    setError(null);
    try {
      const party = await customer.settle();
      if (!party) return;
      const input = formInput(party);
      onSaved(invoice ? await api.updateInvoice(invoice.id, input) : await api.createInvoice({ ...input, payment: payment.payment }));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const canPay = Boolean(settings.payment.upiId || settings.payment.accountNumber);
  return (
    <div className="space-y-4">
      <BackButton label={invoice ? invoice.number : "Invoices"} onPress={onBack} />
      {gone.length > 0 && (
        <FormAlert status="warning">{`No longer in your items, so kept as typed lines: ${gone.map((item) => item.productName).join(", ")}.`}</FormAlert>
      )}
      {(!settings.business.gstin || !canPay) && (
        <FormAlert status="warning">
          <SettingsHints kind="invoice" gstin={settings.business.gstin} canPay={canPay} />
        </FormAlert>
      )}
      <Card title="Customer" text={invoice ? `Changing invoice ${invoice.number}.` : `This will be invoice ${settings.nextInvoiceLabel}.`}>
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
      <Card title={invoice ? "Due date, note and terms" : "Payment, due date and terms"}>
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          {!invoice && <BillPaymentFields state={payment} />}
          <div>
            <DateInput label="Due date (optional)" value={dueOn} onChange={setDueOn} min={invoiceDay} />
            <p className="mt-1 text-xs text-ink-muted">{dueText(invoiceDay, dueOn)}</p>
          </div>
          <div className="sm:col-span-2">
            <TextAreaInput label="Note on the invoice (optional)" name="note" rows={2} value={note} onChange={setNote} placeholder="Warranty, thank you…" />
          </div>
          <div className="sm:col-span-2">
            <TextAreaInput
              label="Terms and conditions (optional)"
              name="terms"
              rows={3}
              value={terms}
              onChange={setTerms}
              placeholder="Printed at the bottom."
            />
            <p className="mt-1 text-xs text-ink-muted">
              New invoices start with the usual terms from <SettingsLink />.
            </p>
          </div>
        </div>
      </Card>

      {error && <FormAlert status="danger">{error}</FormAlert>}
      <div className="flex items-center gap-3">
        <Button onPress={() => void save()} isDisabled={!ready || saving} isPending={saving}>
          {invoice ? "Save changes" : "Create invoice"}
        </Button>
        <Button variant="outline" onPress={() => setPreviewing(true)} isDisabled={!ready || saving}>
          <Eye className="size-4" aria-hidden /> Preview
        </Button>
        <p className="text-sm text-ink-muted">
          {invoice
            ? paidPaise > lines.totalPaise
              ? `${formatInr(paidPaise)} has been received, more than the new total. Record the money given back after saving.`
              : "Stock changes by the difference. Payments stay as they are."
            : "Products are taken out of stock. You can change the invoice later."}
        </p>
      </div>
      {previewing && (
        <PreviewDialog
          title={invoice ? `Invoice ${invoice.number}, changed` : `Invoice ${settings.nextInvoiceLabel}`}
          load={preview}
          saveLabel={invoice ? "Save changes" : "Create invoice"}
          saving={saving}
          onSave={() => {
            setPreviewing(false);
            void save();
          }}
          onClose={() => setPreviewing(false)}
        />
      )}
      {customer.dialog}
    </div>
  );
}
