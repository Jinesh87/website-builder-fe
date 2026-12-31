import { useCallback, useEffect, useState } from "react";
import Allowed from "../../../auth/Allowed.tsx";
import { Button } from "@heroui/react";
import { Plus } from "lucide-react";
import type { AccountsApi, AccountsItem, AccountsItemPage, AccountsSettings, ItemType } from "../../../api/accounts.ts";
import { errorMessage } from "../../../api/http.ts";
import { useDebouncedValue } from "../../../hooks/use-debounced-value.ts";
import ShopSearchField from "../../shop/ShopSearchField.tsx";
import { formatInr } from "../../shop/shop-format.ts";
import ConfirmDialog from "../../ui/ConfirmDialog.tsx";
import FormAlert from "../../ui/FormAlert.tsx";
import SelectInput from "../../ui/SelectInput.tsx";
import { Card, ListState, Pager } from "../accounts-ui.tsx";
import ItemDialog from "./ItemDialog.tsx";

function priceRange(item: AccountsItem): string {
  const prices = item.variants.map((variant) => variant.payablePaise);
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  return low === high ? formatInr(low) : `${formatInr(low)} – ${formatInr(high)}`;
}

/** Accounts → Items: products (shared with the shop) and services. */
export default function ItemsSection({ api, settings }: { api: AccountsApi; settings: AccountsSettings }) {
  const [search, setSearch] = useState("");
  const query = useDebouncedValue(search.trim(), 250);
  const [type, setType] = useState<ItemType | "">("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<AccountsItemPage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ item: AccountsItem | null } | null>(null);
  const [removing, setRemoving] = useState<AccountsItem | null>(null);
  const [removeError, setRemoveError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => setPage(1), [query, type]);

  const load = useCallback(
    () =>
      api
        .items({ search: query, type: type || undefined, page })
        .then((next) => {
          setData(next);
          setError(null);
        })
        .catch((err: unknown) => setError(errorMessage(err))),
    [api, query, type, page],
  );
  useEffect(() => void load(), [load]);

  async function remove() {
    if (!removing) return;
    setBusy(true);
    setRemoveError(null);
    try {
      await api.removeItem(removing.id);
      setRemoving(null);
      await load();
    } catch (err) {
      setRemoveError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card
      title="Items"
      text={
        settings.shopOn
          ? "Everything you bill for. Products here are the same as in your shop; services stay in Accounts."
          : "Everything you bill for: products with stock, and services."
      }
      actions={
        <>
          <ShopSearchField value={search} onChange={setSearch} label="Search items" />
          <SelectInput
            ariaLabel="Type"
            className="w-36"
            value={type}
            onChange={setType}
            options={[
              { value: "", label: "All items" },
              { value: "product", label: "Products" },
              { value: "service", label: "Services" },
            ]}
          />
          <Allowed to="accounts.edit">
<Button size="sm" onPress={() => setEditing({ item: null })}>
            <Plus className="size-4" aria-hidden /> Add item
          </Button>
</Allowed>
        </>
      }
    >
      <ListState
        error={error}
        loading={!data}
        empty={data?.items.length === 0 ? (query || type ? "No items match." : "No items yet. Add what you sell, then make an invoice.") : null}
      />
      {data && data.items.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[42rem] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs text-ink-muted">
                <th className="px-5 py-2 font-medium">Item</th>
                <th className="px-3 py-2 text-right font-medium">Price incl. GST</th>
                <th className="px-3 py-2 text-right font-medium">GST</th>
                <th className="px-3 py-2 text-right font-medium">In stock</th>
                {settings.shopOn && <th className="px-3 py-2 font-medium">Website</th>}
                <th className="px-5 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.items.map((item) => (
                <tr key={item.id}>
                  <td className="max-w-72 px-5 py-3">
                    <p className="truncate font-medium text-ink">{item.name}</p>
                    <p className="truncate text-xs text-ink-muted">
                      {item.type === "service" ? "Service" : item.variants.length > 1 ? `Product · ${item.variants.length} options` : "Product"}
                      {item.variants.length === 1 && item.variants[0]!.sku ? ` · ${item.variants[0]!.sku}` : ""}
                    </p>
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums text-ink">{priceRange(item)}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-ink-body">{item.gstPercent}%</td>
                  <td className="px-3 py-3 text-right tabular-nums text-ink">
                    {item.type === "service" ? "—" : item.variants.reduce((sum, variant) => sum + variant.quantity, 0)}
                  </td>
                  {settings.shopOn && <td className="px-3 py-3 text-ink-body">{item.type === "service" ? "—" : item.listed ? "Shown" : "Hidden"}</td>}
                  <td className="whitespace-nowrap px-5 py-3 text-right">
                    <Allowed to="accounts.edit">
<Button size="sm" variant="outline" onPress={() => setEditing({ item })}>
                      Edit
                    </Button>
</Allowed>{" "}
                    <Allowed to="accounts.delete">
<Button
                      size="sm"
                      variant="ghost"
                      onPress={() => {
                        setRemoveError(null);
                        setRemoving(item);
                      }}
                    >
                      Delete
                    </Button>
</Allowed>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pager {...data} onPage={setPage} />}
      {editing && (
        <ItemDialog
          api={api}
          settings={settings}
          item={editing.item}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            void load();
          }}
        />
      )}
      <ConfirmDialog
        isOpen={Boolean(removing)}
        title={`Delete ${removing?.name ?? "item"}?`}
        confirmLabel="Delete"
        tone="danger"
        isPending={busy}
        onConfirm={remove}
        onCancel={() => setRemoving(null)}
      >
        <p className="text-sm text-ink-body">
          {removing?.type === "service"
            ? "Invoices already made keep it."
            : `Its stock is cleared${settings.shopOn ? " and it is removed from your shop too" : ""}. Invoices and purchases already made keep it.`}{" "}
          This can't be undone.
        </p>
        {removeError && <FormAlert status="danger">{removeError}</FormAlert>}
      </ConfirmDialog>
    </Card>
  );
}
