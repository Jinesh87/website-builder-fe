import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@heroui/react";
import { Plus, X } from "lucide-react";
import type { Project, ProjectRunsApi, PurchaseChoice } from "../../api/project-runs.ts";
import { useDebouncedValue } from "../../hooks/use-debounced-value.ts";
import { formatInr } from "../shop/shop-format.ts";
import CommonModal from "../ui/AppModal.tsx";
import TextInput from "../ui/TextInput.tsx";
import { formatDay } from "../accounts/accounts-draft.ts";
import { Card } from "../accounts/accounts-ui.tsx";
import StatusBadge from "../accounts/StatusBadge.tsx";
import { billLink, accountsRecordLink, INVOICE_STATUS } from "./accounts-links.ts";

type Props = { api: ProjectRunsApi; project: Project; websiteId: string; run: (work: () => Promise<Project>) => Promise<void> };
const KIND = { milestone: "Milestone", wip: "WIP", claim: "Claim sheet", other: "From the quotation", order: "Shop order" } as Record<string, string>;

/** The project's money, from Accounts: the quotation it came from, its bills, what was bought for it. */
export default function ProjectAccountsCard({ api, project, websiteId, run }: Props) {
  const [adding, setAdding] = useState(false);
  const { accountsOn, quotation, invoices, purchases, totals } = project.accounts;
  const spent = totals.costPaise + totals.stockCostPaise;
  const left = project.budgetPaise === null ? null : project.budgetPaise - spent;
  // Without Accounts there is still the order it started from, and stock counted against the budget.
  if (!accountsOn && !invoices.length && (left === null || !spent)) return null;
  const link = "font-medium text-ink underline";
  const margin = totals.billedPaise - spent;
  const numbers = [
    ["Billed", formatInr(totals.billedPaise)],
    ["Received", formatInr(totals.receivedPaise)],
    ["Still due", formatInr(totals.duePaise)],
    ["Bought for it", formatInr(totals.costPaise)],
    ["Stock used", formatInr(totals.stockCostPaise)],
    ["Billed less costs", formatInr(margin)],
    ...(left === null ? [] : [["Budget", formatInr(project.budgetPaise!)], left < 0 ? ["Over budget", formatInr(-left)] : ["Budget left", formatInr(left)]]),
  ];

  return (
    <Card
      title="Money"
      text={quotation ? undefined : "Bills made from this project's stages, and purchases you count against it."}
      actions={
        accountsOn && (
          <Button size="sm" variant="outline" onPress={() => setAdding(true)}>
            <Plus className="size-3.5" /> Add purchase
          </Button>
        )
      }
    >
      <div className="space-y-4 px-5 py-4 text-sm">
        {quotation && (
          <p className="text-ink-body">
            Started from quotation{" "}
            <Link to={accountsRecordLink(websiteId, "quotations", quotation.id)} className={link}>
              {quotation.label}
            </Link>{" "}
            ({formatInr(quotation.totalPaise)}).
          </p>
        )}
        <dl className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {numbers.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-ink-muted">{label}</dt>
              <dd className={label === "Over budget" ? "font-medium text-red-600" : "text-ink"}>{value}</dd>
            </div>
          ))}
        </dl>
        <div>
          <p className="mb-1 text-xs font-medium text-ink">Bills</p>
          {invoices.length === 0 && <p className="text-xs text-ink-muted">No bills yet. Each stage with billing gets its button when it can be billed.</p>}
          <ul className="space-y-1">
            {invoices.map((bill) => (
              <li key={bill.id} className="flex flex-wrap items-center gap-2">
                <Link to={billLink(websiteId, bill)} className={link}>
                  {bill.kind === "order" ? `Order #${bill.number}` : bill.number}
                </Link>
                <span className="text-ink-muted">{[bill.stageName, KIND[bill.kind], formatDay(bill.date.slice(0, 10))].filter(Boolean).join(" · ")}</span>
                <span className="text-ink">{formatInr(bill.totalPaise)}</span>
                <StatusBadge tone={INVOICE_STATUS[bill.status].tone}>{INVOICE_STATUS[bill.status].label}</StatusBadge>
              </li>
            ))}
          </ul>
        </div>
        {accountsOn && <div>
          <p className="mb-1 text-xs font-medium text-ink">Purchases for this project</p>
          {purchases.length === 0 && <p className="text-xs text-ink-muted">None yet. Add the materials and work you bought for this job from Accounts → Purchases.</p>}
          <ul className="space-y-1">
            {purchases.map((purchase) => (
              <li key={purchase.id} className="group flex flex-wrap items-center gap-2">
                <Link to={accountsRecordLink(websiteId, "purchases", purchase.id)} className={link}>
                  {purchase.label}
                </Link>
                <span className="text-ink-muted">
                  {purchase.supplierName} · {formatDay(purchase.date)}
                </span>
                <span className="text-ink">{formatInr(purchase.totalPaise)}</span>
                <button type="button" onClick={() => run(() => api.removePurchase(project.id, purchase.id))} className="text-ink-muted hover:text-red-600" aria-label={`Take ${purchase.label} out of this project`}>
                  <X className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </div>}
      </div>
      {adding && <PurchasePicker api={api} onClose={() => setAdding(false)} onPick={(id) => run(() => api.addPurchase(project.id, id)).then(() => setAdding(false))} />}
    </Card>
  );
}

function PurchasePicker({ api, onClose, onPick }: { api: ProjectRunsApi; onClose: () => void; onPick: (id: string) => void }) {
  const [search, setSearch] = useState("");
  const query = useDebouncedValue(search.trim(), 250);
  const [rows, setRows] = useState<PurchaseChoice[] | null>(null);
  useEffect(() => {
    api.purchases(query).then(setRows).catch(() => setRows([]));
  }, [api, query]);

  return (
    <CommonModal isOpen onClose={onClose} size="md" title="Add a purchase" subtitle="Purchases from Accounts that aren't counted in a project yet." secondaryAction={{ label: "Close", onPress: onClose }}>
      <div className="space-y-3">
        <TextInput label="Search supplier or bill number" name="purchaseSearch" value={search} onChange={setSearch} autoFocus />
        {rows === null && <p className="text-sm text-ink-muted">Loading…</p>}
        {rows?.length === 0 && <p className="text-sm text-ink-muted">No purchases to add. Record them in Accounts → Purchases first.</p>}
        <ul className="divide-y divide-line">
          {rows?.map((row) => (
            <li key={row.id}>
              <button type="button" onClick={() => onPick(row.id)} className="flex w-full items-center gap-3 px-1 py-2 text-left text-sm hover:bg-canvas">
                <span className="font-medium text-ink">{row.label}</span>
                <span className="flex-1 text-ink-muted">
                  {row.supplierName} · {formatDay(row.date)}
                </span>
                <span className="text-ink">{formatInr(row.totalPaise)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </CommonModal>
  );
}
