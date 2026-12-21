import { INVOICE_STATUS_LABEL, type InvoiceStatus } from "../../../api/accounts.ts";

const TONE: Record<InvoiceStatus, string> = {
  paid: "bg-emerald-50 text-emerald-700",
  unpaid: "bg-amber-50 text-amber-800",
  cancelled: "bg-canvas text-ink-muted",
};

export default function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  return <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${TONE[status]}`}>{INVOICE_STATUS_LABEL[status]}</span>;
}
