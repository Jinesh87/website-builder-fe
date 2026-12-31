import { useEffect, useState } from "react";
import Allowed from "../../../auth/Allowed.tsx";
import { Button } from "@heroui/react";
import { Plus } from "lucide-react";
import type { AccountsApi } from "../../../api/accounts.ts";
import type { PartyKind, PartyRow } from "../../../api/accounts-books.ts";
import { errorMessage } from "../../../api/http.ts";
import { useDebouncedValue } from "../../../hooks/use-debounced-value.ts";
import ShopSearchField from "../../shop/ShopSearchField.tsx";
import { formatInr } from "../../shop/shop-format.ts";
import { Card, ListState, Pager } from "../accounts-ui.tsx";
import { useList } from "../use-list.ts";
import { useRecordView } from "../use-record-view.ts";
import PersonDialog from "./PersonDialog.tsx";
import { openParty } from "./PersonPicker.tsx";
import PersonView from "./PersonView.tsx";

const TEXT = {
  customer: {
    title: "Customers",
    text: "People you bill. Website customers are here too, so nobody is entered twice.",
    due: "Owes you",
  },
  supplier: { title: "Suppliers", text: "People you buy from, and what you still have to pay them.", due: "You owe" },
} as const;

/** Accounts → Customers, and Suppliers. */
export default function PeopleSection({ api, kind }: { api: AccountsApi; kind: PartyKind }) {
  const [view, setView] = useRecordView(kind === "customer" ? "customers" : "suppliers");
  if (view.kind === "open") return <PersonView key={view.id} api={api} kind={kind} partyId={view.id} onBack={() => setView({ kind: "list" })} />;
  return <PeopleList api={api} kind={kind} onOpen={(id) => setView({ kind: "open", id })} />;
}

function PeopleList({ api, kind, onOpen }: { api: AccountsApi; kind: PartyKind; onOpen: (id: string) => void }) {
  const [search, setSearch] = useState("");
  const query = useDebouncedValue(search.trim(), 250);
  const [page, setPage] = useState(1);
  const [adding, setAdding] = useState(false);
  const [openError, setOpenError] = useState<string | null>(null);
  useEffect(() => setPage(1), [query]);
  const { data, error } = useList(() => api.parties(kind, { search: query, page }), `${query}|${page}`);
  const text = TEXT[kind];

  async function open(row: PartyRow) {
    try {
      onOpen(row.partyId ?? (await openParty(api, kind, row)).id);
    } catch (err) {
      setOpenError(errorMessage(err));
    }
  }

  return (
    <Card
      title={text.title}
      text={text.text}
      actions={
        <>
          <ShopSearchField value={search} onChange={setSearch} label="Name, phone, email or GSTIN" />
          <Allowed to="accounts.edit">
<Button size="sm" onPress={() => setAdding(true)}>
            <Plus className="size-4" aria-hidden /> Add {kind}
          </Button>
</Allowed>
        </>
      }
    >
      <ListState
        error={error ?? openError}
        loading={!data}
        empty={data?.parties.length === 0 ? (query ? `No ${kind}s match.` : `No ${kind}s yet. They are also saved when you make a bill.`) : null}
      />
      {data && data.parties.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs text-ink-muted">
                <th className="px-5 py-2 font-medium">Name</th>
                <th className="px-3 py-2 font-medium">Contact</th>
                {kind === "customer" && <th className="px-3 py-2 font-medium">From</th>}
                <th className="px-5 py-2 text-right font-medium">{text.due}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.parties.map((row) => (
                <tr key={row.partyId ?? row.shopCustomerId} onClick={() => void open(row)} className="cursor-pointer hover:bg-canvas">
                  <td className="max-w-64 px-5 py-3">
                    <button type="button" className="max-w-full truncate font-medium text-ink hover:underline">
                      {row.name}
                    </button>
                    {row.gstin && <p className="text-xs text-ink-muted">GSTIN {row.gstin}</p>}
                  </td>
                  <td className="max-w-64 px-3 py-3">
                    <p className="truncate text-ink-body">{row.phone ?? row.email ?? "—"}</p>
                    {row.phone && row.email && <p className="truncate text-xs text-ink-muted">{row.email}</p>}
                  </td>
                  {kind === "customer" && <td className="px-3 py-3 text-ink-muted">{row.onWebsite ? "Website" : "Added here"}</td>}
                  <td className="px-5 py-3 text-right tabular-nums text-ink">{row.duePaise > 0 ? <span className="font-medium">{formatInr(row.duePaise)}</span> : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pager {...data} onPage={setPage} />}
      {adding && <PersonDialog api={api} kind={kind} person={null} onClose={() => setAdding(false)} onSaved={(party) => onOpen(party.id)} />}
    </Card>
  );
}
