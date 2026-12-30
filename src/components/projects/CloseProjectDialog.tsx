import type { Project } from "../../api/project-runs.ts";
import { formatInr } from "../shop/shop-format.ts";
import ConfirmDialog from "../ui/ConfirmDialog.tsx";

/** Money still open on a finished project, so nobody closes it by accident with a bill left. */
export function openMoney(project: Project): string[] {
  const { accountsOn, totals, invoices } = project.accounts;
  const notes: string[] = [];
  if (totals.duePaise > 0) notes.push(`${formatInr(totals.duePaise)} is still due from the customer.`);
  // A bill for the whole job (the order, or the quotation's invoice) covers every stage.
  const whole = invoices.some((bill) => (bill.kind === "order" || bill.kind === "other") && bill.status !== "cancelled");
  if (!accountsOn) return notes;
  const unbilled = project.stages.filter((stage) => {
    if (stage.billing === "claim") return stage.claimLines.some((line) => !line.invoiced);
    return !whole && stage.billing !== "none" && (stage.billPaise ?? 0) > stage.billedPaise;
  });
  if (unbilled.length) notes.push(`Not fully billed yet: ${unbilled.map((stage) => stage.name).join(", ")}.`);
  return notes;
}

/** The final approval: closes a project whose stages are all done. */
export default function CloseProjectDialog({ project, isOpen, isPending, onConfirm, onCancel }: { project: Project; isOpen: boolean; isPending: boolean; onConfirm: () => void; onCancel: () => void }) {
  const notes = openMoney(project);
  return (
    <ConfirmDialog isOpen={isOpen} title={`Approve and close ${project.code}?`} confirmLabel="Approve and close" isPending={isPending} onConfirm={onConfirm} onCancel={onCancel}>
      <div className="space-y-2 text-sm text-ink-muted">
        <p>All stages are done. Your name is recorded as the final approval, and the project moves to Completed. You can reopen it later.</p>
        {notes.map((note) => (
          <p key={note} className="rounded-lg bg-amber-50 px-3 py-2 text-amber-900">{note}</p>
        ))}
      </div>
    </ConfirmDialog>
  );
}
