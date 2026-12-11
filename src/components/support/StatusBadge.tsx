import type { TicketStatus } from "../../api/support.ts";
import { STATUS_META } from "./support-labels.ts";

export default function StatusBadge({ status }: { status: TicketStatus }) {
  const meta = STATUS_META[status];
  return <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${meta.className}`}>{meta.label}</span>;
}
