import { useState } from "react";
import { Button } from "@heroui/react";
import { Trash2 } from "lucide-react";
import type { AccountsApi, PurchaseDetail } from "../../../api/accounts.ts";
import { errorMessage } from "../../../api/http.ts";
import { rupeesToPaise } from "../../shop/pos/pos-cart.ts";
import { formatInr } from "../../shop/shop-format.ts";
import FormAlert from "../../ui/FormAlert.tsx";
import TextInput from "../../ui/TextInput.tsx";
import { purchaseLinePaise, rupeeText, todayInIndia, wholeUnits, type PickedItem } from "../accounts-draft.ts";
import { BackButton, Card, CellInput, CheckRow } from "../accounts-ui.tsx";
import ItemPicker from "../ItemPicker.tsx";

type Line = PickedItem & { quantity: string; cost: string; gst: string };

const trimmed = (text: string) => text.trim() || null;

/** A new purchase: the supplier's bill and what came with it. */
export default function PurchaseForm({ api, onBack, onCreated }: { api: AccountsApi; onBack: () => void; onCreated: (purchase: PurchaseDetail) => void }) {
  const [supplier, setSupplier] = useState({ name: "", phone: "", gstin: "", bill: "", note: "" });
  const [date, setDate] = useState(todayInIndia());
  const [lines, setLines] = useState<Line[]>([]);
  const [updateCosts, setUpdateCosts] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const priced = lines.map((line) => {
    const quantity = wholeUnits(line.quantity);
    const cost = rupeesToPaise(line.cost);
    const gst = /^\d{1,3}$/.test(line.gst.trim()) && Number(line.gst) <= 100 ? Number(line.gst) : null;
    return { line, quantity, cost, gst, totalPaise: quantity !== null && cost !== null && gst !== null ? purchaseLinePaise(quantity, cost, gst) : 0 };
  });
  const ready =
    supplier.name.trim() !== "" && date !== "" && priced.length > 0 && priced.every((row) => row.quantity !== null && row.cost !== null && row.gst !== null);

  const setField = (key: keyof typeof supplier) => (value: string) => setSupplier((current) => ({ ...current, [key]: value }));
  const setLine = (variantId: string, patch: Partial<Line>) =>
    setLines((current) => current.map((line) => (line.variant.id === variantId ? { ...line, ...patch } : line)));

  function add(picked: PickedItem) {
    setLines((current) => {
      const index = current.findIndex((line) => line.variant.id === picked.variant.id);
      if (index < 0) return [...current, { ...picked, quantity: "1", cost: rupeeText(picked.variant.costPaise), gst: String(picked.item.gstPercent) }];
      return current.map((line, at) => (at === index ? { ...line, quantity: String((wholeUnits(line.quantity) ?? 0) + 1) } : line));
    });
  }

  async function save() {
    if (!ready) return;
    setSaving(true);
    setError(null);
    try {
      onCreated(
        await api.createPurchase({
          supplierName: supplier.name.trim(),
          supplierPhone: trimmed(supplier.phone),
          supplierGstin: trimmed(supplier.gstin),
          billNumber: trimmed(supplier.bill),
          purchasedOn: date,
          note: trimmed(supplier.note),
          items: priced.map(({ line, quantity, cost, gst }) => ({
            variantId: line.variant.id,
            quantity: quantity!,
            unitCostPaise: cost!,
            gstPercent: gst!,
          })),
          updateCosts,
        }),
      );
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <BackButton label="Purchases" onPress={onBack} />
      <Card title="Supplier">
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <TextInput label="Supplier name" name="supplierName" value={supplier.name} onChange={setField("name")} isRequired autoFocus />
          <TextInput label="Phone" name="supplierPhone" type="tel" value={supplier.phone} onChange={setField("phone")} />
          <TextInput label="GSTIN" name="supplierGstin" value={supplier.gstin} onChange={(value) => setField("gstin")(value.toUpperCase())} />
          <TextInput label="Supplier's bill number" name="billNumber" value={supplier.bill} onChange={setField("bill")} />
          <div>
            <label htmlFor="purchase-date" className="mb-1 block text-sm font-medium text-ink">
              Date
            </label>
            <input
              id="purchase-date"
              type="date"
              max={todayInIndia()}
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="h-9 w-full rounded-lg border border-ed-border bg-surface px-3 text-sm text-ink"
            />
          </div>
          <TextInput label="Note (optional)" name="note" value={supplier.note} onChange={setField("note")} />
        </div>
      </Card>

      <Card title="What you bought" text="New to you? Add it under Items first. Enter costs without GST, as on most suppliers' bills.">
        <div className="p-5">
          <ItemPicker api={api} type="product" showCost onPick={add} />
        </div>
        {priced.length > 0 && (
          <div className="overflow-x-auto border-t border-line">
            <table className="w-full min-w-[42rem] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs text-ink-muted">
                  <th className="px-5 py-2 font-medium">Item</th>
                  <th className="px-3 py-2 text-right font-medium">Quantity</th>
                  <th className="px-3 py-2 text-right font-medium">Cost each (₹)</th>
                  <th className="px-3 py-2 text-right font-medium">GST %</th>
                  <th className="px-3 py-2 text-right font-medium">Total</th>
                  <th className="px-5 py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {priced.map(({ line, quantity, cost, gst, totalPaise }) => (
                  <tr key={line.variant.id}>
                    <td className="max-w-64 px-5 py-3">
                      <p className="truncate font-medium text-ink">
                        {line.item.name}
                        {line.variant.name !== "Standard" && ` (${line.variant.name})`}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {line.variant.quantity} in stock{quantity !== null && `, ${line.variant.quantity + quantity} after`}
                      </p>
                    </td>
                    <td className="px-3 py-3 text-right">
                      <CellInput label={`Quantity of ${line.item.name}`} width="w-20" value={line.quantity} invalid={quantity === null} onChange={(value) => setLine(line.variant.id, { quantity: value })} />
                    </td>
                    <td className="px-3 py-3 text-right">
                      <CellInput label={`Cost of ${line.item.name}`} width="w-28" value={line.cost} invalid={cost === null} onChange={(value) => setLine(line.variant.id, { cost: value })} />
                    </td>
                    <td className="px-3 py-3 text-right">
                      <CellInput label={`GST on ${line.item.name}`} width="w-16" value={line.gst} invalid={gst === null} onChange={(value) => setLine(line.variant.id, { gst: value })} />
                    </td>
                    <td className="px-3 py-3 text-right font-medium tabular-nums text-ink">{formatInr(totalPaise)}</td>
                    <td className="px-5 py-3 text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        isIconOnly
                        aria-label={`Remove ${line.item.name}`}
                        onPress={() => setLines((current) => current.filter((row) => row.variant.id !== line.variant.id))}
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line p-5">
          <CheckRow checked={updateCosts} onChange={setUpdateCosts}>
            Save these as the items' cost prices
          </CheckRow>
          <div className="text-right">
            <p className="text-xs text-ink-muted">Total, GST included</p>
            <p className="text-2xl font-semibold tabular-nums text-ink">{formatInr(priced.reduce((sum, row) => sum + row.totalPaise, 0))}</p>
          </div>
        </div>
      </Card>

      {error && <FormAlert status="danger">{error}</FormAlert>}
      <div className="flex items-center gap-3">
        <Button onPress={() => void save()} isDisabled={!ready || saving} isPending={saving}>
          Save purchase
        </Button>
        <p className="text-sm text-ink-muted">The quantities are added to your stock.</p>
      </div>
    </div>
  );
}
