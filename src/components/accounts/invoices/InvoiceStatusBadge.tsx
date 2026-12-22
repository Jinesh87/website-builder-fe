import { INVOICE_STATUS_LABEL, type InvoiceStatus } from "../../../api/accounts.ts";
import StatusBadge from "../StatusBadge.tsx";

const TONE = { paid: "good", partial: "wait", unpaid: "wait", cancelled: "quiet" } as const;

/** Paid, Partly paid, Unpaid or Cancelled; Overdue, in red, once the due date has passed with money still due. */
export default function InvoiceStatusBadge({ status, overdue = false }: { status: InvoiceStatus; overdue?: boolean }) {
  if (overdue) return <StatusBadge tone="late">Overdue</StatusBadge>;
  return <StatusBadge tone={TONE[status]}>{INVOICE_STATUS_LABEL[status]}</StatusBadge>;
}
