import { useEffect, useState } from "react";
import Allowed from "../../../auth/Allowed.tsx";
import { Button } from "@heroui/react";
import { Plus } from "lucide-react";
import type { AccountsApi, AccountsSettings } from "../../../api/accounts.ts";
import { QUOTATION_STATUS_LABEL, type QuotationStatus } from "../../../api/accounts-books.ts";
import { useDebouncedValue } from "../../../hooks/use-debounced-value.ts";
import ShopSearchField from "../../shop/ShopSearchField.tsx";
import { formatInr } from "../../shop/shop-format.ts";
import SelectInput from "../../ui/SelectInput.tsx";
import { formatDate } from "../accounts-draft.ts";
import { Card, ListState, Pager } from "../accounts-ui.tsx";
import { useList } from "../use-list.ts";
import { useRecordView } from "../use-record-view.ts";
import QuotationForm from "./QuotationForm.tsx";
import QuotationStatusBadge from "./QuotationStatusBadge.tsx";
import QuotationView from "./QuotationView.tsx";
import { useQuotationFromLead } from "./use-quotation-from-lead.ts";

const STATUSES: { value: QuotationStatus | ""; label: string }[] = [
  { value: "", label: "All quotations" },
  ...(Object.keys(QUOTATION_STATUS_LABEL) as QuotationStatus[]).map((value) => ({ value, label: QUOTATION_STATUS_LABEL[value] })),
];

/** Accounts → Quotations. */
export default function QuotationsSection({ api, settings, onInvoiceMade }: { api: AccountsApi; settings: AccountsSettings; onInvoiceMade: () => void }) {
  const [view, setView] = useRecordView("quotations");
  const fromLead = useQuotationFromLead(api);
  const back = () => setView({ kind: "list" });
  if (fromLead.prefill) {
    const done = fromLead.clear;
    return (
      <QuotationForm
        key={fromLead.prefill.leadId}
        api={api}
        settings={settings}
        quotation={null}
        fromLead={fromLead.prefill}
        onBack={() => {
          done();
          back();
        }}
        onSaved={(quotation) => {
          done();
          setView({ kind: "open", id: quotation.id });
        }}
      />
    );
  }
  if (view.kind === "new") {
    return <QuotationForm api={api} settings={settings} quotation={null} onBack={back} onSaved={(quotation) => setView({ kind: "open", id: quotation.id })} />;
  }
  if (view.kind === "open") return <QuotationView key={view.id} api={api} settings={settings} quotationId={view.id} onBack={back} onInvoiceMade={onInvoiceMade} />;
  return <QuotationList api={api} onNew={() => setView({ kind: "new" })} onOpen={(id) => setView({ kind: "open", id })} />;
}

function QuotationList({ api, onNew, onOpen }: { api: AccountsApi; onNew: () => void; onOpen: (id: string) => void }) {
  const [search, setSearch] = useState("");
  const query = useDebouncedValue(search.trim(), 250);
  const [status, setStatus] = useState<QuotationStatus | "">("");
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [query, status]);
  const { data, error } = useList(() => api.quotations({ search: query, status: status || undefined, page }), `${query}|${status}|${page}`);

  return (
    <Card
      title="Quotations"
      text="Price offers for your customers. Make the invoice from one when they say yes."
      actions={
        <>
          <ShopSearchField value={search} onChange={setSearch} label="Number, customer or phone" />
          <SelectInput ariaLabel="Status" className="w-40" value={status} onChange={setStatus} options={STATUSES} />
          <Allowed to="accounts.edit">
<Button size="sm" onPress={onNew}>
            <Plus className="size-4" aria-hidden /> New quotation
          </Button>
</Allowed>
        </>
      }
    >
      <ListState error={error} loading={!data} empty={data?.quotations.length === 0 ? (query || status ? "No quotations match." : "No quotations yet.") : null} />
      {data && data.quotations.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs text-ink-muted">
                <th className="px-5 py-2 font-medium">Quotation</th>
                <th className="px-3 py-2 font-medium">Customer</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 text-right font-medium">Total</th>
                <th className="px-5 py-2 text-right font-medium">Made</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.quotations.map((quotation) => (
                <tr key={quotation.id} onClick={() => onOpen(quotation.id)} className="cursor-pointer hover:bg-canvas">
                  <td className="px-5 py-3">
                    <button type="button" className="font-medium text-ink hover:underline">
                      {quotation.number}
                    </button>
                  </td>
                  <td className="max-w-56 px-3 py-3">
                    <p className="truncate text-ink">{quotation.customer.name}</p>
                    <p className="truncate text-xs text-ink-muted">{quotation.customer.phone ?? quotation.customer.email ?? ""}</p>
                  </td>
                  <td className="px-3 py-3">
                    <QuotationStatusBadge status={quotation.status} />
                  </td>
                  <td className="px-3 py-3 text-right font-medium tabular-nums text-ink">{formatInr(quotation.totalPaise)}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-right text-ink-muted">{formatDate(quotation.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pager {...data} onPage={setPage} />}
    </Card>
  );
}
