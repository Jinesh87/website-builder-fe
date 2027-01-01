import { useState } from "react";
import type { AccountsApi, AccountsSettings, InvoiceDetail } from "../../../api/accounts.ts";
import { QUOTATION_STATUS_LABEL, type QuotationAction, type QuotationDetail } from "../../../api/accounts-books.ts";
import Allowed from "../../../auth/Allowed.tsx";
import { errorMessage } from "../../../api/http.ts";
import { formatInr, formatWhen } from "../../shop/shop-format.ts";
import CommonModal from "../../ui/AppModal.tsx";
import FormAlert from "../../ui/FormAlert.tsx";
import { formatDay } from "../accounts-draft.ts";
import { BackButton, Card, ListState } from "../accounts-ui.tsx";
import DocumentButtons from "../documents/DocumentButtons.tsx";
import DocumentTable from "../documents/DocumentTable.tsx";
import EarlierVersions from "../documents/EarlierVersions.tsx";
import TermsBlock from "../documents/TermsBlock.tsx";
import BillPaymentFields, { useBillPayment } from "../payments/BillPaymentFields.tsx";
import { useList } from "../use-list.ts";
import { useOpenRecord } from "../use-record-view.ts";
import StartProjectLink from "../../projects/StartProjectLink.tsx";
import QuotationActions from "./QuotationActions.tsx";
import QuotationForm from "./QuotationForm.tsx";
import QuotationStatusBadge from "./QuotationStatusBadge.tsx";
import LeadLink from "./LeadLink.tsx";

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

  async function changeStatus(action: QuotationAction, reason: string | null = null) {
    setBusy(true);
    setMessage(null);
    try {
      setQuotation(await api.quotationStatus(quotationId, action, reason));
    } catch (err) {
      setMessage({ status: "danger", text: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  const { customer, customerId, invoice, status, validUntil, sentAt, decidedAt } = quotation;
  const details = [customer.phone, customer.email, customer.gstin && `GSTIN ${customer.gstin}`, customer.address].filter(Boolean);
  return (
    <div className="space-y-4">
      <BackButton label="Quotations" onPress={onBack} />
      {message && <FormAlert status={message.status}>{message.text}</FormAlert>}
      {quotation.lead && <LeadLink lead={quotation.lead} />}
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
              email={async (to) => {
                const sent = await api.emailQuotation(quotation.id, to);
                // Emailing a draft marks it as sent.
                setQuotation(await api.quotation(quotation.id));
                return sent;
              }}
              onMessage={setMessage}
            />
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
            {status === "draft" && <p>Not sent yet. It can be changed until it is.</p>}
            {sentAt && <p>Sent {formatWhen(sentAt)}</p>}
            {decidedAt && status !== "invoiced" && (
              <p>
                {status === "accepted" ? "Accepted" : "Declined"} {formatWhen(decidedAt)}
                {quotation.declineReason ? `: ${quotation.declineReason}` : ""}
              </p>
            )}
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
        <StartProjectLink
          websiteId={api.websiteId}
          from={{ kind: "quotation", id: quotation.id }}
          confirmed={quotation.status === "accepted" || quotation.status === "invoiced"}
          text="The customer said yes. Run the work as a project, stage by stage."
        />
        <Allowed to="accounts.edit">
<QuotationActions
          quotation={quotation}
          busy={busy}
          onAction={(action, reason) => void changeStatus(action, reason)}
          onEdit={() => setMode("edit")}
          onInvoice={() => setMode("invoice")}
        />
</Allowed>
      </Card>
      <EarlierVersions
        text="Kept as the customer got them, each time the quotation was changed after it was sent."
        versions={quotation.versions.map((row) => ({
          key: row.revision,
          label: row.number,
          status: QUOTATION_STATUS_LABEL[row.status],
          totalPaise: row.totalPaise,
          replacedAt: row.replacedAt,
          replacedBy: row.replacedBy,
        }))}
        load={(revision) => api.quotationVersion(quotation.id, revision)}
        html={(revision) => api.quotationVersionHtml(quotation.id, revision)}
        pdf={(revision) => api.quotationVersionPdf(quotation.id, revision)}
      />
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
