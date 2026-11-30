import { useEffect, useMemo, useState } from "react";
import { Button, Spinner } from "@heroui/react";
import { errorMessage } from "../../api/http.ts";
import { shopSlotStockApi, type SlotStock, type SlotStockSheet } from "../../api/shop-slot-stock.ts";
import FormAlert from "../ui/FormAlert.tsx";

type Drafts = Record<string, Record<string, string>>;

const inputClass =
  "h-9 w-20 rounded-lg border border-line bg-surface px-2 text-sm text-ink outline-none focus:border-primary";

function toDrafts(sheet: SlotStockSheet): Drafts {
  const drafts: Drafts = {};
  for (const product of sheet.products) {
    drafts[product.id] = {};
    for (const slot of sheet.slots) {
      const units = product.slotStock?.[slot.time];
      drafts[product.id]![slot.time] = units === undefined ? "" : String(units);
    }
  }
  return drafts;
}

function fromDraft(draft: Record<string, string> | undefined): SlotStock | null {
  const out: SlotStock = {};
  for (const [time, value] of Object.entries(draft ?? {})) {
    if (value.trim() === "") continue;
    out[time] = Math.max(0, Math.min(9999, Math.floor(Number(value) || 0)));
  }
  return Object.keys(out).length > 0 ? out : null;
}

/**
 * Inventory → Daily slot stock: how many of each product the shop makes for each delivery time. It refills
 * every day; what is left today is shown under each box. Only shown when the shop turned the feature on.
 */
export default function SlotStockPanel({ websiteId }: { websiteId: string }) {
  const [sheet, setSheet] = useState<SlotStockSheet | null>(null);
  const [drafts, setDrafts] = useState<Drafts>({});
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  const load = () =>
    shopSlotStockApi
      .sheet(websiteId)
      .then((next) => {
        setSheet(next);
        setDrafts(toDrafts(next));
      })
      .catch((err) => setError(errorMessage(err)));

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [websiteId]);

  const changed = useMemo(() => {
    const set = new Set<string>();
    for (const product of sheet?.products ?? []) {
      if (JSON.stringify(fromDraft(drafts[product.id])) !== JSON.stringify(product.slotStock ?? null)) set.add(product.id);
    }
    return set;
  }, [sheet, drafts]);

  if (error && !sheet) return <FormAlert status="danger">{error}</FormAlert>;
  if (!sheet) {
    return (
      <div className="flex justify-center p-6">
        <Spinner size="sm" />
      </div>
    );
  }
  if (!sheet.enabled || sheet.slots.length === 0) return null;

  async function save(productId: string) {
    setSaving(productId);
    setError(null);
    setSaved(null);
    try {
      await shopSlotStockApi.save(websiteId, productId, fromDraft(drafts[productId]));
      await load();
      setSaved(productId);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(null);
    }
  }

  const setUnits = (productId: string, time: string, value: string) =>
    setDrafts((current) => ({ ...current, [productId]: { ...current[productId], [time]: value } }));

  return (
    <section className="mb-6 rounded-xl border border-line bg-surface">
      <div className="border-b border-line p-5">
        <h2 className="text-base font-semibold text-ink">Daily slot stock</h2>
        <p className="mt-1 max-w-3xl text-sm text-ink-body">
          How many of each product you make for each delivery time. It refills every day by itself. When a slot sells
          out, the site shows “Available at …” with the next time it can be delivered. Leave a product empty to sell it
          from its normal stock; leave one time empty to not sell it at that time.
        </p>
      </div>
      {error && (
        <div className="px-5 pt-4">
          <FormAlert status="danger">{error}</FormAlert>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-ink-body">
              <th className="px-5 py-3 font-medium">Product</th>
              {sheet.slots.map((slot) => (
                <th key={slot.time} className="px-3 py-3 font-medium">
                  {slot.label}
                </th>
              ))}
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody>
            {sheet.products.map((product) => (
              <tr key={product.id} className="border-b border-line last:border-0">
                <td className="px-5 py-3">
                  <p className="font-medium text-ink">{product.name}</p>
                  <p className="text-xs text-ink-body">
                    {product.categoryName ?? "No category"}
                    {product.slotStock ? " · daily slot stock" : " · normal stock"}
                  </p>
                </td>
                {sheet.slots.map((slot) => (
                  <td key={slot.time} className="px-3 py-3 align-top">
                    <input
                      type="number"
                      min={0}
                      max={9999}
                      inputMode="numeric"
                      aria-label={`${product.name} units for ${slot.label}`}
                      placeholder="—"
                      value={drafts[product.id]?.[slot.time] ?? ""}
                      onChange={(event) => setUnits(product.id, slot.time, event.target.value)}
                      className={inputClass}
                    />
                    {product.slotStock && slot.time in product.leftToday && (
                      <p className="mt-1 text-xs text-ink-body">{product.leftToday[slot.time]} left today</p>
                    )}
                  </td>
                ))}
                <td className="px-5 py-3 text-right align-top">
                  <Button
                    size="sm"
                    variant={changed.has(product.id) ? "primary" : "outline"}
                    isDisabled={!changed.has(product.id) || saving !== null}
                    onPress={() => void save(product.id)}
                  >
                    {saving === product.id ? "Saving…" : saved === product.id && !changed.has(product.id) ? "Saved" : "Save"}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
