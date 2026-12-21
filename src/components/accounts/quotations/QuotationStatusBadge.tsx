import { QUOTATION_STATUS_LABEL, type QuotationStatus } from "../../../api/accounts-books.ts";
import StatusBadge from "../StatusBadge.tsx";

const TONE = { open: "wait", expired: "quiet", declined: "quiet", invoiced: "good" } as const;

export default function QuotationStatusBadge({ status }: { status: QuotationStatus }) {
  return <StatusBadge tone={TONE[status]}>{QUOTATION_STATUS_LABEL[status]}</StatusBadge>;
}
