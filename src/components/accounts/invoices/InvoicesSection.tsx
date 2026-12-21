import { useEffect, useState } from "react";
import { Button } from "@heroui/react";
import { Plus } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import type { AccountsApi, AccountsSettings, InvoicePage, InvoiceStatus } from "../../../api/accounts.ts";
import { errorMessage } from "../../../api/http.ts";
import { useDebouncedValue } from "../../../hooks/use-debounced-value.ts";
import ShopSearchField from "../../shop/ShopSearchField.tsx";
import { formatInr, formatWhen } from "../../shop/shop-format.ts";
import SelectInput from "../../ui/SelectInput.tsx";
import { Card, ListState, Pager } from "../accounts-ui.tsx";
import InvoiceForm from "./InvoiceForm.tsx";
import InvoiceStatusBadge from "./InvoiceStatusBadge.tsx";
import InvoiceView from "./InvoiceView.tsx";

type View = { kind: "list" } | { kind: "new" } | { kind: "open"; id: string };

/** Accounts → Invoices. `?invoice=<id>` (from Shop → Sales summary) opens that invoice. */
export default function InvoicesSection({
  api,
  settings,
  onInvoiceMade,
}: {
  api: AccountsApi;
  settings: AccountsSettings;
  /** The next invoice number has moved on. */
  onInvoiceMade: () => void;
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const linked = searchParams.get("invoice");
  const [view, setView] = useState<View>(linked ? { kind: "open", id: linked } : { kind: "list" });

  // Taken off the address once opened, so going back to the list and reloading shows the list.
  useEffect(() => {
    if (!linked) return;
    setView({ kind: "open", id: linked });
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        params.delete("invoice");
        return params;
      },
      { replace: true },
    );
  }, [linked, setSearchParams]);

  if (view.kind === "new") {
    return (
      <InvoiceForm
        api={api}
        settings={settings}
        onBack={() => setView({ kind: "list" })}
        onCreated={(invoice) => {
          setView({ kind: "open", id: invoice.id });
          onInvoiceMade();
        }}
      />
    );
  }
  if (view.kind === "open") return <InvoiceView key={view.id} api={api} invoiceId={view.id} onBack={() => setView({ kind: "list" })} />;
  return <InvoiceList api={api} onNew={() => setView({ kind: "new" })} onOpen={(id) => setView({ kind: "open", id })} />;
}

function InvoiceList({ api, onNew, onOpen }: { api: AccountsApi; onNew: () => void; onOpen: (id: string) => void }) {
  const [search, setSearch] = useState("");
  const query = useDebouncedValue(search.trim(), 250);
  const [status, setStatus] = useState<InvoiceStatus | "">("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<InvoicePage | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setPage(1), [query, status]);

  useEffect(() => {
    let cancelled = false;
    api
      .invoices({ search: query, status: status || undefined, page })
      .then((next) => {
        if (cancelled) return;
        setData(next);
        setError(null);
      })
      .catch((err: unknown) => !cancelled && setError(errorMessage(err)));
    return () => {
      cancelled = true;
    };
  }, [api, query, status, page]);

  return (
    <Card
      title="Invoices"
      text={
        data && data.unpaid.count > 0
          ? `${data.unpaid.count} unpaid, ${formatInr(data.unpaid.totalPaise)} to collect`
          : "Bills you make here. Online and POS orders stay under Shop."
      }
      actions={
        <>
          <ShopSearchField value={search} onChange={setSearch} label="Number, customer or phone" />
          <SelectInput
            ariaLabel="Status"
            className="w-36"
            value={status}
            onChange={setStatus}
            options={[
              { value: "", label: "All invoices" },
              { value: "unpaid", label: "Unpaid" },
              { value: "paid", label: "Paid" },
              { value: "cancelled", label: "Cancelled" },
            ]}
          />
          <Button size="sm" onPress={onNew}>
            <Plus className="size-4" aria-hidden /> New invoice
          </Button>
        </>
      }
    >
      <ListState
        error={error}
        loading={!data}
        empty={data?.invoices.length === 0 ? (query || status ? "No invoices match." : "No invoices yet. Add your items first, then make one.") : null}
      />
      {data && data.invoices.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs text-ink-muted">
                <th className="px-5 py-2 font-medium">Invoice</th>
                <th className="px-3 py-2 font-medium">Customer</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 text-right font-medium">Total</th>
                <th className="px-5 py-2 text-right font-medium">Made</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.invoices.map((invoice) => (
                <tr key={invoice.id} onClick={() => onOpen(invoice.id)} className="cursor-pointer hover:bg-canvas">
                  <td className="px-5 py-3">
                    <button type="button" className="font-medium text-ink hover:underline" onClick={() => onOpen(invoice.id)}>
                      {invoice.number}
                    </button>
                  </td>
                  <td className="max-w-56 px-3 py-3">
                    <p className="truncate text-ink">{invoice.customer.name}</p>
                    <p className="truncate text-xs text-ink-muted">{invoice.customer.phone ?? invoice.customer.email ?? ""}</p>
                  </td>
                  <td className="px-3 py-3">
                    <InvoiceStatusBadge status={invoice.status} />
                  </td>
                  <td className="px-3 py-3 text-right font-medium tabular-nums text-ink">{formatInr(invoice.totalPaise)}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-right text-ink-muted">{formatWhen(invoice.createdAt)}</td>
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
