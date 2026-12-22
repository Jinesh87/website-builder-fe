import { INVOICE_STATUS_LABEL, type InvoiceStatus } from "../../../api/accounts.ts";
import StatusBadge from "../StatusBadge.tsx";

const TONE = { paid: "good", partial: "wait", unpaid: "wait", cancelled: "quiet" } as const;

export default function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  return <StatusBadge tone={TONE[status]}>{INVOICE_STATUS_LABEL[status]}</StatusBadge>;
}
