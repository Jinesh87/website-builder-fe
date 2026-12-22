import type { PurchaseStatus } from "../../../api/accounts.ts";
import StatusBadge from "../StatusBadge.tsx";

const BADGE = {
  paid: { tone: "good", label: "Paid" },
  partial: { tone: "wait", label: "Partly paid" },
  unpaid: { tone: "wait", label: "Not paid" },
  refund: { tone: "wait", label: "Money to get back" },
  unknown: { tone: "quiet", label: "Payment not recorded" },
} as const;

export default function PurchaseStatusBadge({ status }: { status: PurchaseStatus }) {
  return <StatusBadge tone={BADGE[status].tone}>{BADGE[status].label}</StatusBadge>;
}
