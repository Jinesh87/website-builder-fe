import { useState } from "react";
import { Button } from "@heroui/react";
import { FileText, Pencil } from "lucide-react";
import type { AccountsApi, AccountsSettings, InvoiceDetail } from "../../../api/accounts.ts";
import type { QuotationDetail } from "../../../api/accounts-books.ts";
import { errorMessage } from "../../../api/http.ts";
import { formatInr, formatWhen } from "../../shop/shop-format.ts";
import CommonModal from "../../ui/AppModal.tsx";
import FormAlert from "../../ui/FormAlert.tsx";
import { formatDay } from "../accounts-draft.ts";
import { BackButton, Card, ListState } from "../accounts-ui.tsx";
import DocumentButtons from "../documents/DocumentButtons.tsx";
import DocumentTable from "../documents/DocumentTable.tsx";
import TermsBlock from "../documents/TermsBlock.tsx";
import BillPaymentFields, { useBillPayment } from "../payments/BillPaymentFields.tsx";
import { useList } from "../use-list.ts";
import { useOpenRecord } from "../use-record-view.ts";
import QuotationForm from "./QuotationForm.tsx";
import QuotationStatusBadge from "./QuotationStatusBadge.tsx";

/** One quotation: print, PDF, email, change it, or turn it into an invoice. */
export default function QuotationView({
  api,
  settings,
  quotationId,
  onBack,
  onInvoiceMade,
}: {
  api: AccountsApi;
  settings: AccountsSettings;
  quotationId: string;
  onBack: () => void;
  onInvoiceMade: () => void;
}) {
  const { data: quotation, error, setData: setQuotation } = useList(() => api.quotation(quotationId), quotationId);
  const [message, setMessage] = useState<{ status: "success" | "danger"; text: string } | null>(null);
  const [mode, setMode] = useState<"view" | "edit" | "invoice">("view");
  const [busy, setBusy] = useState(false);
  const openRecord = useOpenRecord();

  if (!quotation) {
    return (
      <div className="space-y-4">
        <BackButton label="Quotations" onPress={onBack} />
        <ListState error={error} loading={!error} empty={null} />
      </div>
    );
  }
  if (mode === "edit") {
    return (
      <QuotationForm
        api={api}
        settings={settings}
        quotation={quotation}
        onBack={() => setMode("view")}
        onSaved={(next) => {
          setQuotation(next);
          setMode("view");
          setMessage({ status: "success", text: "Saved." });
        }}
      />
    );
  }

  async function decline(declined: boolean) {
    setBusy(true);
    setMessage(null);
    try {
      setQuotation(await api.declineQuotation(quotationId, declined));
    } catch (err) {
      setMessage({ status: "danger", text: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  const { customer, customerId, invoice, status, validUntil } = quotation;
  const isOpen = status === "open" || status === "expired";
  const details = [customer.phone, customer.email, customer.gstin && `GSTIN ${customer.gstin}`, customer.address].filter(Boolean);
  return (
    <div className="space-y-4">
      <BackButton label="Quotations" onPress={onBack} />
      {message && <FormAlert status={message.status}>{message.text}</FormAlert>}
      <Card
        title={`Quotation ${quotation.number}`}
        text={`${formatWhen(quotation.createdAt)}${quotation.createdBy ? ` · made by ${quotation.createdBy}` : ""}`}
        actions={
          <>
            <QuotationStatusBadge status={status} />
            <DocumentButtons
              name="quotation"
              number={quotation.number}
              savedEmail={customer.email}
              html={() => api.quotationHtml(quotation.id)}
              pdf={() => api.quotationPdf(quotation.id)}
              email={(to) => api.emailQuotation(quotation.id, to)}
              onMessage={setMessage}
            />
            {isOpen && (
              <Button size="sm" onPress={() => setMode("invoice")}>
                <FileText className="size-4" aria-hidden /> Make invoice
              </Button>
            )}
          </>
        }
      >
        <div className="grid gap-5 p-5 sm:grid-cols-2">
          <div>
            <p className="text-xs text-ink-muted">Customer</p>
            {customerId ? (
              <button type="button" className="mt-1 text-sm font-medium text-ink underline" onClick={() => openRecord("customers", customerId)}>
                {customer.name}
              </button>
            ) : (
              <p className="mt-1 text-sm font-medium text-ink">{customer.name}</p>
            )}
            {details.map((line) => (
              <p key={line} className="whitespace-pre-line text-sm text-ink-body">
                {line}
              </p>
            ))}
          </div>
          <div className="text-sm text-ink-body">
            {validUntil && <p>Valid until {formatDay(validUntil)}</p>}
            {invoice && (
              <p>
                Invoice{" "}
                <button type="button" className="font-medium text-ink underline" onClick={() => openRecord("invoices", invoice.id)}>
                  {invoice.number}
                </button>
              </p>
            )}
          </div>
        </div>
        <DocumentTable {...quotation} />
        {quotation.terms && <TermsBlock terms={quotation.terms} />}
        {status !== "invoiced" && (
          <div className="flex justify-end gap-2 border-t border-line px-5 py-3">
            {isOpen ? (
              <>
                <Button size="sm" variant="ghost" onPress={() => void decline(true)} isDisabled={busy}>
                  Customer said no
                </Button>
                <Button size="sm" variant="outline" onPress={() => setMode("edit")}>
                  <Pencil className="size-4" aria-hidden /> Edit
                </Button>
              </>
            ) : (
              <Button size="sm" variant="outline" onPress={() => void decline(false)} isDisabled={busy}>
                Open it again
              </Button>
            )}
          </div>
        )}
      </Card>
      {mode === "invoice" && (
        <MakeInvoiceDialog
          api={api}
          quotation={quotation}
          onClose={() => setMode("view")}
          onDone={(made) => {
            onInvoiceMade();
            openRecord("invoices", made.id);
          }}
        />
      )}
    </div>
  );
}

function MakeInvoiceDialog({
  api,
  quotation,
  onClose,
  onDone,
}: {
  api: AccountsApi;
  quotation: QuotationDetail;
  onClose: () => void;
  onDone: (invoice: InvoiceDetail) => void;
}) {
  const payment = useBillPayment(quotation.totalPaise);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function make() {
    setSaving(true);
    setError(null);
    try {
      onDone(await api.invoiceQuotation(quotation.id, payment.payment));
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
      title="Make the invoice"
      subtitle={`${formatInr(quotation.totalPaise)} for ${quotation.customer.name}. The products are taken out of stock now.`}
      subtitleClassName="whitespace-normal!"
      primaryAction={{ label: "Make invoice", onPress: make, isPending: saving, isDisabled: saving || Boolean(payment.error) }}
      secondaryAction={{ label: "Close", onPress: onClose }}
    >
      <div className="space-y-4">
        {quotation.status === "expired" && <p className="text-sm text-ink-body">This offer has expired. The invoice still uses its prices.</p>}
        <BillPaymentFields state={payment} />
        {error && <FormAlert status="danger">{error}</FormAlert>}
      </div>
    </CommonModal>
  );
}
