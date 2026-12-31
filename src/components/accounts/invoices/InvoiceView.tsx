import { useState } from "react";
import Allowed from "../../../auth/Allowed.tsx";
import { Button } from "@heroui/react";
import { Pencil } from "lucide-react";
import type { AccountsApi, AccountsSettings } from "../../../api/accounts.ts";
import { formatWhen } from "../../shop/shop-format.ts";
import { formatDay } from "../accounts-draft.ts";
import TermsBlock from "../documents/TermsBlock.tsx";
import FormAlert from "../../ui/FormAlert.tsx";
import { BackButton, Card, ListState } from "../accounts-ui.tsx";
import DocumentButtons from "../documents/DocumentButtons.tsx";
import DocumentTable from "../documents/DocumentTable.tsx";
import EarlierVersions from "../documents/EarlierVersions.tsx";
import PaymentsCard from "../payments/PaymentsCard.tsx";
import { useList } from "../use-list.ts";
import { useOpenRecord } from "../use-record-view.ts";
import CancelInvoiceDialog from "./CancelInvoiceDialog.tsx";
import InvoiceForm from "./InvoiceForm.tsx";
import InvoiceStatusBadge from "./InvoiceStatusBadge.tsx";

/** One invoice: print, PDF, email, its payments, edit and cancel. */
export default function InvoiceView({
  api,
  settings,
  invoiceId,
  onBack,
}: {
  api: AccountsApi;
  settings: AccountsSettings;
  invoiceId: string;
  onBack: () => void;
}) {
  const { data: invoice, error, setData: setInvoice } = useList(() => api.invoice(invoiceId), invoiceId);
  const [message, setMessage] = useState<{ status: "success" | "danger"; text: string } | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [editing, setEditing] = useState(false);
  const openRecord = useOpenRecord();

  if (!invoice) {
    return (
      <div className="space-y-4">
        <BackButton label="Invoices" onPress={onBack} />
        <ListState error={error} loading={!error} empty={null} />
      </div>
    );
  }

  if (editing) {
    return (
      <InvoiceForm
        api={api}
        settings={settings}
        invoice={invoice}
        onBack={() => setEditing(false)}
        onSaved={(next) => {
          setInvoice(next);
          setEditing(false);
          setMessage({ status: "success", text: "Invoice saved. Stock and what's due are updated." });
        }}
      />
    );
  }

  const { customer, customerId, quotation } = invoice;
  const details = [customer.phone, customer.email, customer.gstin && `GSTIN ${customer.gstin}`, customer.address].filter(Boolean);
  return (
    <div className="space-y-4">
      <BackButton label="Invoices" onPress={onBack} />
      {message && <FormAlert status={message.status}>{message.text}</FormAlert>}
      <Card
        title={`Invoice ${invoice.number}`}
        text={`${formatWhen(invoice.createdAt)}${invoice.createdBy ? ` · made by ${invoice.createdBy}` : ""}`}
        actions={
          <>
            <InvoiceStatusBadge status={invoice.status} overdue={invoice.overdue} />
            <DocumentButtons
              name="invoice"
              number={invoice.number}
              savedEmail={customer.email}
              html={() => api.invoiceHtml(invoice.id)}
              pdf={() => api.invoicePdf(invoice.id)}
              email={(to) => api.emailInvoice(invoice.id, to)}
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
            {quotation && (
              <p>
                Made from quotation{" "}
                <button type="button" className="font-medium text-ink underline" onClick={() => openRecord("quotations", quotation.id)}>
                  {quotation.number}
                </button>
              </p>
            )}
            {invoice.dueOn && invoice.duePaise > 0 && (
              <p className={invoice.overdue ? "font-medium text-red-700" : undefined}>
                {invoice.overdue ? `Overdue: it was due by ${formatDay(invoice.dueOn)}` : `Due by ${formatDay(invoice.dueOn)}`}
              </p>
            )}
            {invoice.status === "cancelled" && <p>Cancelled{invoice.cancelReason ? `: ${invoice.cancelReason}` : ""}</p>}
          </div>
        </div>
        <DocumentTable {...invoice} />
        {invoice.terms && <TermsBlock terms={invoice.terms} />}
        {invoice.status !== "cancelled" && (
          <div className="flex justify-end gap-2 border-t border-line px-5 py-3">
            <Allowed to="accounts.delete">
<Button size="sm" variant="outline" onPress={() => setCancelling(true)}>
              Cancel invoice
            </Button>
</Allowed>
            <Allowed to="accounts.edit">
<Button size="sm" variant="outline" onPress={() => setEditing(true)}>
              <Pencil className="size-4" aria-hidden /> Edit
            </Button>
</Allowed>
          </div>
        )}
      </Card>
      {(invoice.status !== "cancelled" || invoice.payments.length > 0) && (
        <PaymentsCard
          side="in"
          payments={invoice.payments}
          duePaise={invoice.duePaise}
          onRecord={async (input) => setInvoice(await api.payInvoice(invoice.id, input))}
          onRemove={async (paymentId) => setInvoice(await api.removeInvoicePayment(invoice.id, paymentId))}
        />
      )}
      <EarlierVersions
        text="The invoice as it was before each change. The number stays the same."
        versions={invoice.versions.map((row) => ({
          key: row.version,
          label: `${invoice.number}, version ${row.version}`,
          totalPaise: row.totalPaise,
          replacedAt: row.replacedAt,
          replacedBy: row.replacedBy,
        }))}
        load={(version) => api.invoiceVersion(invoice.id, version)}
      />
      {cancelling && (
        <CancelInvoiceDialog
          api={api}
          invoice={invoice}
          onClose={() => setCancelling(false)}
          onDone={(next) => {
            setInvoice(next);
            setCancelling(false);
            setMessage({ status: "success", text: "Invoice cancelled. Its products are back in stock." });
          }}
        />
      )}
    </div>
  );
}
