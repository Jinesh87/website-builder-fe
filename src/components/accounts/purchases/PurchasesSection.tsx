import { useEffect, useState } from "react";
import Allowed from "../../../auth/Allowed.tsx";
import { Button } from "@heroui/react";
import { Plus, Undo2 } from "lucide-react";
import { itemLabel, type AccountsApi } from "../../../api/accounts.ts";
import { useDebouncedValue } from "../../../hooks/use-debounced-value.ts";
import ShopSearchField from "../../shop/ShopSearchField.tsx";
import { formatInr, formatWhen } from "../../shop/shop-format.ts";
import { formatDay } from "../accounts-draft.ts";
import { BackButton, Card, ListState, Pager } from "../accounts-ui.tsx";
import PaymentsCard from "../payments/PaymentsCard.tsx";
import { useList } from "../use-list.ts";
import { useOpenRecord, useRecordView } from "../use-record-view.ts";
import PurchaseForm from "./PurchaseForm.tsx";
import PurchaseReturnDialog from "./PurchaseReturnDialog.tsx";
import PurchaseStatusBadge from "./PurchaseStatusBadge.tsx";

/** Accounts → Purchases: what was bought, from whom and for how much. */
export default function PurchasesSection({ api }: { api: AccountsApi }) {
  const [view, setView] = useRecordView("purchases");
  const back = () => setView({ kind: "list" });
  if (view.kind === "new") return <PurchaseForm api={api} onBack={back} onCreated={(purchase) => setView({ kind: "open", id: purchase.id })} />;
  if (view.kind === "open") return <PurchaseView api={api} purchaseId={view.id} onBack={back} />;
  return <PurchaseList api={api} onNew={() => setView({ kind: "new" })} onOpen={(id) => setView({ kind: "open", id })} />;
}

function PurchaseList({ api, onNew, onOpen }: { api: AccountsApi; onNew: () => void; onOpen: (id: string) => void }) {
  const [search, setSearch] = useState("");
  const query = useDebouncedValue(search.trim(), 250);
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [query]);

  const { data, error } = useList(() => api.purchases({ search: query, page }), `${query}|${page}`);

  return (
    <Card
      title="Purchases"
      text="Goods you bought from suppliers. Saving one adds them to your stock."
      actions={
        <>
          <ShopSearchField value={search} onChange={setSearch} label="Supplier, bill number or item" />
          <Allowed to="accounts.edit">
<Button size="sm" onPress={onNew}>
            <Plus className="size-4" aria-hidden /> New purchase
          </Button>
</Allowed>
        </>
      }
    >
      <ListState error={error} loading={!data} empty={data?.purchases.length === 0 ? (query ? "No purchases match." : "No purchases yet.") : null} />
      {data && data.purchases.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs text-ink-muted">
                <th className="px-5 py-2 font-medium">Purchase</th>
                <th className="px-3 py-2 font-medium">Supplier</th>
                <th className="px-3 py-2 font-medium">Payment</th>
                <th className="px-3 py-2 text-right font-medium">Units kept</th>
                <th className="px-3 py-2 text-right font-medium">Total</th>
                <th className="px-5 py-2 text-right font-medium">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.purchases.map((purchase) => (
                <tr key={purchase.id} onClick={() => onOpen(purchase.id)} className="cursor-pointer hover:bg-canvas">
                  <td className="px-5 py-3">
                    <button type="button" className="font-medium text-ink hover:underline" onClick={() => onOpen(purchase.id)}>
                      {purchase.number}
                    </button>
                  </td>
                  <td className="max-w-56 px-3 py-3">
                    <p className="truncate text-ink">{purchase.supplierName}</p>
                    {purchase.billNumber && <p className="truncate text-xs text-ink-muted">Bill {purchase.billNumber}</p>}
                  </td>
                  <td className="px-3 py-3">
                    <PurchaseStatusBadge status={purchase.status} />
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums text-ink">{purchase.units}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-ink">
                    <p className="font-medium">{formatInr(purchase.totalPaise)}</p>
                    {purchase.returnedPaise > 0 && <p className="text-xs text-ink-muted">{formatInr(purchase.returnedPaise)} returned</p>}
                    {purchase.status === "partial" && <p className="text-xs text-ink-muted">{formatInr(purchase.duePaise)} due</p>}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-right text-ink-muted">{formatDay(purchase.purchasedOn)}</td>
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

function PurchaseView({ api, purchaseId, onBack }: { api: AccountsApi; purchaseId: string; onBack: () => void }) {
  const { data: purchase, error, setData: setPurchase } = useList(() => api.purchase(purchaseId), purchaseId);
  const [returning, setReturning] = useState(false);
  const openRecord = useOpenRecord();

  if (!purchase) {
    return (
      <div className="space-y-4">
        <BackButton label="Purchases" onPress={onBack} />
        <ListState error={error} loading={!error} empty={null} />
      </div>
    );
  }
  const details = [purchase.supplierPhone, purchase.supplierGstin && `GSTIN ${purchase.supplierGstin}`, purchase.billNumber && `Bill ${purchase.billNumber}`].filter(Boolean);
  return (
    <div className="space-y-4">
      <BackButton label="Purchases" onPress={onBack} />
      <Card
        title={`${purchase.number} from ${purchase.supplierName}`}
        text={[formatDay(purchase.purchasedOn), ...details, `saved ${formatWhen(purchase.createdAt)}${purchase.createdBy ? ` by ${purchase.createdBy}` : ""}`].join(" · ")}
        actions={
          <>
            <PurchaseStatusBadge status={purchase.status} />
            {purchase.supplierId && (
              <Button size="sm" variant="ghost" onPress={() => openRecord("suppliers", purchase.supplierId!)}>
                Open supplier
              </Button>
            )}
            {purchase.units > 0 && (
              <Allowed to="accounts.edit">
<Button size="sm" variant="outline" onPress={() => setReturning(true)}>
                <Undo2 className="size-4" aria-hidden /> Return goods
              </Button>
</Allowed>
            )}
          </>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs text-ink-muted">
                <th className="px-5 py-2 font-medium">Item</th>
                <th className="px-3 py-2 text-right font-medium">Bought</th>
                <th className="px-3 py-2 text-right font-medium">Returned</th>
                <th className="px-3 py-2 text-right font-medium">Cost each</th>
                <th className="px-3 py-2 text-right font-medium">GST</th>
                <th className="px-5 py-2 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {purchase.items.map((item) => (
                <tr key={item.id}>
                  <td className="px-5 py-3 text-ink">{itemLabel(item)}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-ink">{item.quantity}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-ink-body">{item.returnedQuantity || "—"}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-ink-body">{formatInr(item.unitCostPaise)}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-ink-body">{item.gstPercent}%</td>
                  <td className="px-5 py-3 text-right font-medium tabular-nums text-ink">{formatInr(item.totalPaise)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-4 border-t border-line p-5">
          <p className="max-w-md text-sm text-ink-body">{purchase.note}</p>
          <div className="ml-auto text-right text-sm text-ink-muted">
            <p>
              Before GST {formatInr(purchase.taxablePaise)} · GST {formatInr(purchase.gstPaise)}
            </p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-ink">{formatInr(purchase.totalPaise)}</p>
            {purchase.returnedPaise > 0 && <p>{formatInr(purchase.returnedPaise)} of goods returned</p>}
          </div>
        </div>
      </Card>
      <PaymentsCard
        side="out"
        payments={purchase.payments}
        duePaise={purchase.duePaise}
        recordablePaise={purchase.status === "unknown" ? purchase.totalPaise - purchase.returnedPaise : undefined}
        onRecord={async (input) => setPurchase(await api.payPurchase(purchase.id, input))}
        onRemove={async (paymentId) => setPurchase(await api.removePurchasePayment(purchase.id, paymentId))}
      />
      {returning && (
        <PurchaseReturnDialog
          api={api}
          purchase={purchase}
          onClose={() => setReturning(false)}
          onDone={(next) => {
            setPurchase(next);
            setReturning(false);
          }}
        />
      )}
    </div>
  );
}
