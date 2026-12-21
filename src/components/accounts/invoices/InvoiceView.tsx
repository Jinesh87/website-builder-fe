import { useEffect, useState } from "react";
import { Button } from "@heroui/react";
import { Download, Mail, Printer } from "lucide-react";
import { itemLabel, PAYMENT_METHODS, type AccountsApi, type InvoiceDetail } from "../../../api/accounts.ts";
import { errorMessage } from "../../../api/http.ts";
import { downloadBlob } from "../../../utils/download.ts";
import { printHtml } from "../../../utils/print-html.ts";
import { formatInr, formatWhen } from "../../shop/shop-format.ts";
import FormAlert from "../../ui/FormAlert.tsx";
import { BackButton, Card, ListState } from "../accounts-ui.tsx";
import InvoiceActionDialog, { type InvoiceAction } from "./InvoiceActionDialog.tsx";
import InvoiceStatusBadge from "./InvoiceStatusBadge.tsx";

/** One invoice: print, PDF, email, paid or unpaid, and cancel. */
export default function InvoiceView({ api, invoiceId, onBack }: { api: AccountsApi; invoiceId: string; onBack: () => void }) {
  const [invoice, setInvoice] = useState<InvoiceDetail | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [message, setMessage] = useState<{ status: "success" | "danger"; text: string } | null>(null);
  const [busy, setBusy] = useState<"print" | "pdf" | null>(null);
  const [action, setAction] = useState<InvoiceAction | null>(null);

  useEffect(() => {
    let cancelled = false;
    api
      .invoice(invoiceId)
      .then((loaded) => !cancelled && setInvoice(loaded))
      .catch((err: unknown) => !cancelled && setLoadError(errorMessage(err)));
    return () => {
      cancelled = true;
    };
  }, [api, invoiceId]);

  async function output(kind: "print" | "pdf") {
    if (!invoice) return;
    setBusy(kind);
    setMessage(null);
    try {
      if (kind === "print") printHtml(await api.invoiceHtml(invoice.id));
      else downloadBlob(await api.invoicePdf(invoice.id), `invoice-${invoice.number.replace(/[^A-Za-z0-9-]+/g, "-")}.pdf`);
    } catch (err) {
      setMessage({ status: "danger", text: errorMessage(err) });
    } finally {
      setBusy(null);
    }
  }

  if (!invoice) {
    return (
      <div className="space-y-4">
        <BackButton label="Invoices" onPress={onBack} />
        <ListState error={loadError} loading={!loadError} empty={null} />
      </div>
    );
  }

  const { customer } = invoice;
  const method = PAYMENT_METHODS.find((option) => option.value === invoice.paymentMethod)?.label;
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
            <InvoiceStatusBadge status={invoice.status} />
            <Button size="sm" variant="outline" onPress={() => void output("print")} isPending={busy === "print"}>
              <Printer className="size-4" aria-hidden /> Print
            </Button>
            <Button size="sm" variant="outline" onPress={() => void output("pdf")} isPending={busy === "pdf"}>
              <Download className="size-4" aria-hidden /> PDF
            </Button>
            <Button size="sm" variant="outline" onPress={() => setAction("email")}>
              <Mail className="size-4" aria-hidden /> Email
            </Button>
            {invoice.status === "unpaid" && (
              <Button size="sm" onPress={() => setAction("pay")}>
                Mark as paid
              </Button>
            )}
          </>
        }
      >
        <div className="grid gap-5 p-5 sm:grid-cols-2">
          <div>
            <p className="text-xs text-ink-muted">Customer</p>
            <p className="mt-1 text-sm font-medium text-ink">{customer.name}</p>
            {details.map((line) => (
              <p key={line} className="whitespace-pre-line text-sm text-ink-body">
                {line}
              </p>
            ))}
          </div>
          <div>
            <p className="text-xs text-ink-muted">Payment</p>
            <p className="mt-1 text-sm text-ink">
              {invoice.paidAt ? `Paid${method ? ` by ${method}` : ""} on ${formatWhen(invoice.paidAt)}` : "Not paid yet"}
            </p>
            {invoice.paymentReference && <p className="text-sm text-ink-body">Reference {invoice.paymentReference}</p>}
            {invoice.status === "cancelled" && (
              <p className="mt-1 text-sm text-ink-body">Cancelled{invoice.cancelReason ? `: ${invoice.cancelReason}` : ""}</p>
            )}
          </div>
        </div>
        <div className="overflow-x-auto border-t border-line">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs text-ink-muted">
                <th className="px-5 py-2 font-medium">Item</th>
                <th className="px-3 py-2 text-right font-medium">Quantity</th>
                <th className="px-3 py-2 text-right font-medium">Before GST</th>
                <th className="px-3 py-2 text-right font-medium">GST</th>
                <th className="px-5 py-2 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {invoice.items.map((item) => (
                <tr key={item.id}>
                  <td className="px-5 py-3 text-ink">{itemLabel(item)}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-ink">{item.quantity}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-ink-body">{formatInr(item.taxablePaise)}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-ink-body">
                    {formatInr(item.gstPaise)} ({item.gstPercent}%)
                  </td>
                  <td className="px-5 py-3 text-right font-medium tabular-nums text-ink">{formatInr(item.totalPaise)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-4 border-t border-line p-5">
          <p className="max-w-md whitespace-pre-line text-sm text-ink-body">{invoice.note}</p>
          <div className="ml-auto text-right text-sm text-ink-muted">
            <p>
              Before GST {formatInr(invoice.taxablePaise)} · GST {formatInr(invoice.gstPaise)}
            </p>
            {invoice.discountPaise > 0 && <p>After a discount of {formatInr(invoice.discountPaise)}</p>}
            <p className="mt-1 text-2xl font-semibold tabular-nums text-ink">{formatInr(invoice.totalPaise)}</p>
          </div>
        </div>
        {invoice.status !== "cancelled" && (
          <div className="flex justify-end gap-2 border-t border-line px-5 py-3">
            {invoice.status === "paid" && (
              <Button size="sm" variant="ghost" onPress={() => setAction("unpay")}>
                Mark as unpaid
              </Button>
            )}
            <Button size="sm" variant="outline" onPress={() => setAction("cancel")}>
              Cancel invoice
            </Button>
          </div>
        )}
      </Card>
      {action && (
        <InvoiceActionDialog
          api={api}
          invoice={invoice}
          action={action}
          onClose={() => setAction(null)}
          onDone={(next, text) => {
            setInvoice(next);
            setMessage({ status: "success", text });
            setAction(null);
          }}
        />
      )}
    </div>
  );
}
