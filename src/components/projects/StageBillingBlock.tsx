import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@heroui/react";
import { FileText, X } from "lucide-react";
import type { ClaimInput, Project, ProjectRunsApi, ProjectStage } from "../../api/project-runs.ts";
import { formatInr } from "../shop/shop-format.ts";
import { rupeesToPaise } from "../shop/pos/pos-cart.ts";
import StatusBadge from "../accounts/StatusBadge.tsx";
import { accountsRecordLink, INVOICE_STATUS } from "./accounts-links.ts";

type Props = { api: ProjectRunsApi; project: Project; stage: ProjectStage; websiteId: string; run: (work: () => Promise<Project>) => Promise<void> };

const share = (valuePaise: number | null, percent: number) => (valuePaise ? Math.round((valuePaise * percent) / 100) : 0);
const claimTotal = (line: Pick<ClaimInput, "quantity" | "ratePaise" | "gstPercent">) => {
  const taxable = Math.round(line.quantity * line.ratePaise);
  return taxable + Math.round((taxable * line.gstPercent) / 100);
};

/** A stage's bills: milestone when done, WIP by work done, or a claim sheet of lines. Made as Accounts invoices. */
export default function StageBillingBlock({ api, project, stage, websiteId, run }: Props) {
  const { accountsOn, invoices } = project.accounts;
  const bills = invoices.filter((bill) => bill.stageId === stage.id);
  const live = project.status !== "CANCELLED";
  const whole = invoices.find((item) => (item.kind === "order" || item.kind === "other") && item.status !== "cancelled");
  const bill = () => run(() => api.bill(project.id, stage.id));
  if (!accountsOn) return <p className="text-xs text-ink-muted">Install Accounts under Apps to make this stage&apos;s bills from here.</p>;

  if (whole && stage.billing !== "claim" && !bills.length) {
    return <p className="text-xs text-ink-muted">No bill needed for this stage: the full price is on {whole.kind === "order" ? `order #${whole.number}` : whole.number}.</p>;
  }

  return (
    <div className="space-y-2 rounded-lg border border-line p-3">
      <p className="text-xs font-medium text-ink">Billing</p>
      {stage.billing === "milestone" && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-ink-body">
          <span>
            Milestone {stage.billPercent}% of the price{project.valuePaise ? ` = ${formatInr(share(project.valuePaise, stage.billPercent))}` : ""}, billed when the stage is done.
          </span>
          {live && stage.status === "DONE" && stage.billedPaise === 0 && (
            <Button size="sm" onPress={bill}>
              <FileText className="size-3.5" /> Create invoice
            </Button>
          )}
        </div>
      )}
      {stage.billing === "wip" && <WipRow api={api} project={project} stage={stage} run={run} onBill={bill} live={live} />}
      {stage.billing === "claim" && <ClaimSheet api={api} project={project} stage={stage} run={run} onBill={bill} live={live} />}
      {bills.length > 0 && (
        <ul className="space-y-1 border-t border-line pt-2 text-sm">
          {bills.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center gap-2">
              <Link to={accountsRecordLink(websiteId, "invoices", item.id)} className="font-medium text-ink underline">
                {item.number}
              </Link>
              <span className="text-ink-body">{formatInr(item.totalPaise)}</span>
              <StatusBadge tone={INVOICE_STATUS[item.status].tone}>{INVOICE_STATUS[item.status].label}</StatusBadge>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

type RowProps = Omit<Props, "websiteId"> & { onBill: () => Promise<void>; live: boolean };

function WipRow({ api, project, stage, run, onBill, live }: RowProps) {
  const [done, setDone] = useState(String(stage.progressPercent));
  const stageValue = share(project.valuePaise, stage.billPercent);
  const due = Math.max(0, share(stageValue, stage.progressPercent) - stage.billedPaise);
  const typed = Math.min(100, Math.max(0, Math.round(Number(done) || 0)));
  return (
    <div className="space-y-2 text-sm text-ink-body">
      <p>
        This stage is {stage.billPercent}% of the price{stageValue ? ` (${formatInr(stageValue)})` : ""}. Work done: {stage.progressPercent}% · billed {formatInr(stage.billedPaise)} · can bill now {formatInr(due)}.
      </p>
      {live && (
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 text-xs text-ink-muted">
            Work done
            <input value={done} onChange={(event) => setDone(event.target.value.replace(/[^\d]/g, "").slice(0, 3))} inputMode="numeric" aria-label="Work done percent" className="h-8 w-16 rounded-lg border border-ed-border px-2 text-sm text-ink focus:border-ed-accent focus:outline-none" />%
          </label>
          <Button size="sm" variant="outline" isDisabled={typed === stage.progressPercent} onPress={() => run(() => api.changeStage(project.id, stage.id, { progressPercent: typed }))}>
            Save
          </Button>
          {due > 0 && (
            <Button size="sm" onPress={onBill}>
              <FileText className="size-3.5" /> Bill {formatInr(due)}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

const EMPTY_LINE = { description: "", quantity: "1", unit: "", rate: "", gst: "18" };

function ClaimSheet({ api, project, stage, run, onBill, live }: RowProps) {
  const [line, setLine] = useState(EMPTY_LINE);
  const open = stage.claimLines.filter((item) => !item.invoiced);
  const openTotal = open.reduce((sum, item) => sum + claimTotal(item), 0);
  const ratePaise = line.rate.trim() ? rupeesToPaise(line.rate) : null;
  const quantity = Math.round(Number(line.quantity));
  const ready = line.description.trim() && ratePaise && quantity >= 1;
  const field = "h-8 rounded-lg border border-ed-border px-2 text-sm text-ink focus:border-ed-accent focus:outline-none";

  async function add() {
    if (!ready) return;
    await run(() => api.addClaim(project.id, stage.id, { description: line.description.trim(), quantity, unit: line.unit.trim() || null, ratePaise: ratePaise!, gstPercent: Number(line.gst) || 0 }));
    setLine(EMPTY_LINE);
  }

  return (
    <div className="space-y-2 text-sm">
      {stage.claimLines.length === 0 && <p className="text-xs text-ink-muted">No claim lines yet. Add the work done, with quantity and rate.</p>}
      {stage.claimLines.length > 0 && (
        <ul className="divide-y divide-line">
          {stage.claimLines.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center gap-2 py-1.5">
              <span className="min-w-0 flex-1 text-ink">{item.description}</span>
              <span className="text-xs text-ink-muted">
                {item.quantity}
                {item.unit ? ` ${item.unit}` : ""} × {formatInr(item.ratePaise)} + {item.gstPercent}% GST
              </span>
              <span className="w-24 text-right text-ink">{formatInr(claimTotal(item))}</span>
              {item.invoiced ? (
                <StatusBadge tone="good">Billed</StatusBadge>
              ) : (
                live && (
                  <button type="button" onClick={() => run(() => api.removeClaim(project.id, stage.id, item.id))} className="text-ink-muted hover:text-red-600" aria-label={`Remove ${item.description}`}>
                    <X className="size-3.5" />
                  </button>
                )
              )}
            </li>
          ))}
        </ul>
      )}
      {live && (
        <form
          className="flex flex-wrap items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            void add();
          }}
        >
          <input value={line.description} onChange={(e) => setLine({ ...line, description: e.target.value })} maxLength={160} placeholder="Work done, e.g. Wall tiling" aria-label="Claim line" className={`${field} min-w-40 flex-1`} />
          <input value={line.quantity} onChange={(e) => setLine({ ...line, quantity: e.target.value.replace(/[^\d]/g, "") })} inputMode="numeric" aria-label="Quantity" className={`${field} w-16`} />
          <input value={line.unit} onChange={(e) => setLine({ ...line, unit: e.target.value })} maxLength={20} placeholder="sq ft" aria-label="Unit" className={`${field} w-20`} />
          <input value={line.rate} onChange={(e) => setLine({ ...line, rate: e.target.value })} inputMode="decimal" placeholder="Rate ₹" aria-label="Rate in rupees, before GST" className={`${field} w-24`} />
          <select value={line.gst} onChange={(e) => setLine({ ...line, gst: e.target.value })} aria-label="GST" className={`${field} w-20`}>
            {[0, 5, 12, 18, 28].map((rate) => (
              <option key={rate} value={rate}>{rate}%</option>
            ))}
          </select>
          <Button size="sm" variant="outline" type="submit" isDisabled={!ready}>Add line</Button>
        </form>
      )}
      {live && open.length > 0 && (
        <Button size="sm" onPress={onBill}>
          <FileText className="size-3.5" /> Bill {open.length} {open.length === 1 ? "line" : "lines"} ({formatInr(openTotal)})
        </Button>
      )}
    </div>
  );
}
