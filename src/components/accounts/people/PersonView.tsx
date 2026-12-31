import { useState } from "react";
import Allowed from "../../../auth/Allowed.tsx";
import { Button } from "@heroui/react";
import { Pencil } from "lucide-react";
import { INVOICE_STATUS_LABEL, type AccountsApi, type InvoiceStatus, type PurchaseStatus } from "../../../api/accounts.ts";
import type { PartyDetail, PartyKind, PartyRecord, PartyRow, QuotationStatus } from "../../../api/accounts-books.ts";
import { errorMessage } from "../../../api/http.ts";
import { formatInr } from "../../shop/shop-format.ts";
import ConfirmDialog from "../../ui/ConfirmDialog.tsx";
import FormAlert from "../../ui/FormAlert.tsx";
import { formatDate } from "../accounts-draft.ts";
import { BackButton, Card, ListState } from "../accounts-ui.tsx";
import InvoiceStatusBadge from "../invoices/InvoiceStatusBadge.tsx";
import PurchaseStatusBadge from "../purchases/PurchaseStatusBadge.tsx";
import QuotationStatusBadge from "../quotations/QuotationStatusBadge.tsx";
import StatusBadge from "../StatusBadge.tsx";
import { useList } from "../use-list.ts";
import { useOpenRecord } from "../use-record-view.ts";
import PersonDialog from "./PersonDialog.tsx";

const RECORD_NAME: Record<PartyRecord["kind"], string> = {
  invoice: "Invoice",
  quotation: "Quotation",
  "website-order": "Website order",
  purchase: "Purchase",
};

/** A customer's or supplier's page: details, what is due, and everything they were billed. */
export default function PersonView({ api, kind, partyId, onBack }: { api: AccountsApi; kind: PartyKind; partyId: string; onBack: () => void }) {
  const { data: person, error, reload } = useList(() => api.party(kind, partyId), partyId);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [joining, setJoining] = useState<PartyRow | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const back = kind === "customer" ? "Customers" : "Suppliers";

  async function run(work: () => Promise<unknown>, done: () => void) {
    setBusy(true);
    setProblem(null);
    try {
      await work();
      done();
    } catch (err) {
      setProblem(errorMessage(err));
    } finally {
      setBusy(false);
      setDeleting(false);
      setJoining(null);
    }
  }

  if (!person) {
    return (
      <div className="space-y-4">
        <BackButton label={back} onPress={onBack} />
        <ListState error={error} loading={!error} empty={null} />
      </div>
    );
  }
  const details = [person.phone, person.email, person.gstin && `GSTIN ${person.gstin}`, person.address].filter(Boolean);
  return (
    <div className="space-y-4">
      <BackButton label={back} onPress={onBack} />
      {problem && <FormAlert status="danger">{problem}</FormAlert>}
      {person.lookalikes.map((other) => (
        <div key={other.partyId ?? other.shopCustomerId} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface px-5 py-3 text-sm">
          <p className="text-ink">
            <span className="font-medium">{other.name}</span>
            {other.onWebsite && " (website customer)"} has the same phone, email or GSTIN. Is it the same person?
          </p>
          <Allowed to="accounts.delete">
<Button size="sm" variant="outline" onPress={() => setJoining(other)}>
            Yes, join them
          </Button>
</Allowed>
        </div>
      ))}
      <Card
        title={person.name}
        text={person.onWebsite ? "Has an account on your website" : undefined}
        actions={
          <>
            {person.records.length === 0 && (
              <Allowed to="accounts.delete">
<Button size="sm" variant="ghost" onPress={() => setDeleting(true)}>
                Delete
              </Button>
</Allowed>
            )}
            <Allowed to="accounts.edit">
<Button size="sm" variant="outline" onPress={() => setEditing(true)}>
              <Pencil className="size-4" aria-hidden /> Edit
            </Button>
</Allowed>
          </>
        }
      >
        <div className="grid gap-5 p-5 sm:grid-cols-2">
          <div className="text-sm text-ink-body">
            {details.length === 0 && <p className="text-ink-muted">No phone, email or address saved.</p>}
            {details.map((line) => (
              <p key={line} className="whitespace-pre-line">
                {line}
              </p>
            ))}
            {person.note && <p className="mt-2 whitespace-pre-line text-ink-muted">{person.note}</p>}
          </div>
          <Totals person={person} />
        </div>
        <Records records={person.records} />
      </Card>
      {editing && (
        <PersonDialog
          api={api}
          kind={kind}
          person={person}
          onClose={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            reload();
          }}
        />
      )}
      <ConfirmDialog
        isOpen={deleting}
        title={`Delete ${person.name}?`}
        confirmLabel="Delete"
        tone="danger"
        isPending={busy}
        onConfirm={() => run(() => api.removeParty(kind, person.id), onBack)}
        onCancel={() => setDeleting(false)}
      >
        They are taken off your {kind} list.{person.onWebsite && " Their website account stays, so they still show as a website customer."}
      </ConfirmDialog>
      <ConfirmDialog
        isOpen={joining !== null}
        title="Join these two?"
        confirmLabel="Join them"
        tone="warning"
        isPending={busy}
        onConfirm={() =>
          joining &&
          run(() => api.mergeParty(kind, person.id, joining.partyId ? { partyId: joining.partyId } : { shopCustomerId: joining.shopCustomerId! }), reload)
        }
        onCancel={() => setJoining(null)}
      >
        {joining?.name}'s bills move to {person.name}, and the list shows one entry. This can't be undone.
      </ConfirmDialog>
    </div>
  );
}

function Totals({ person }: { person: PartyDetail }) {
  const { billedPaise, websitePaise, duePaise, refundPaise } = person.totals;
  const isCustomer = person.kind === "customer";
  const rows = [
    { label: isCustomer ? "Invoices" : "Purchases", paise: billedPaise, show: true },
    { label: "Website orders", paise: websitePaise, show: websitePaise > 0 },
    { label: isCustomer ? "To give back" : "To get back", paise: refundPaise, show: refundPaise > 0 },
  ];
  return (
    <dl className="space-y-1 text-sm sm:text-right">
      <dt className="text-xs text-ink-muted">{isCustomer ? "Owes you" : "You owe"}</dt>
      <dd className="text-2xl font-semibold tabular-nums text-ink">{formatInr(duePaise)}</dd>
      {rows
        .filter((row) => row.show)
        .map((row) => (
          <dd key={row.label} className="text-ink-body">
            {row.label} <span className="font-medium tabular-nums text-ink">{formatInr(row.paise)}</span>
          </dd>
        ))}
    </dl>
  );
}

function RecordStatus({ record }: { record: PartyRecord }) {
  if (record.kind === "invoice" && record.status in INVOICE_STATUS_LABEL) return <InvoiceStatusBadge status={record.status as InvoiceStatus} />;
  if (record.kind === "quotation") return <QuotationStatusBadge status={record.status as QuotationStatus} />;
  if (record.kind === "purchase") return <PurchaseStatusBadge status={record.status as PurchaseStatus} />;
  return <StatusBadge tone="quiet">{record.status.charAt(0).toUpperCase() + record.status.slice(1)}</StatusBadge>;
}

function Records({ records }: { records: PartyRecord[] }) {
  const openRecord = useOpenRecord();
  if (records.length === 0) return <p className="border-t border-line px-5 py-8 text-center text-sm text-ink-muted">Nothing billed yet.</p>;
  const open = (record: PartyRecord) => {
    if (record.kind === "invoice") openRecord("invoices", record.id);
    if (record.kind === "quotation") openRecord("quotations", record.id);
    if (record.kind === "purchase") openRecord("purchases", record.id);
  };
  return (
    <div className="overflow-x-auto border-t border-line">
      <table className="w-full min-w-[36rem] text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs text-ink-muted">
            <th className="px-5 py-2 font-medium">Bill</th>
            <th className="px-3 py-2 font-medium">Date</th>
            <th className="px-3 py-2 font-medium">Status</th>
            <th className="px-3 py-2 text-right font-medium">Total</th>
            <th className="px-5 py-2 text-right font-medium">Due</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {records.map((record) => (
            <tr key={record.id}>
              <td className="px-5 py-3">
                {record.kind === "website-order" ? (
                  <span className="text-ink">
                    {RECORD_NAME[record.kind]} {record.number}
                  </span>
                ) : (
                  <button type="button" className="font-medium text-ink hover:underline" onClick={() => open(record)}>
                    {RECORD_NAME[record.kind]} {record.number}
                  </button>
                )}
              </td>
              <td className="whitespace-nowrap px-3 py-3 text-ink-muted">{formatDate(record.date)}</td>
              <td className="px-3 py-3">
                <RecordStatus record={record} />
              </td>
              <td className="px-3 py-3 text-right tabular-nums text-ink">{formatInr(record.totalPaise)}</td>
              <td className="px-5 py-3 text-right tabular-nums text-ink">{record.duePaise && record.duePaise > 0 ? formatInr(record.duePaise) : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
