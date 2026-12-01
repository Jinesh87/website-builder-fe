import { useEffect, useMemo, useState } from "react";
import { Button, Spinner } from "@heroui/react";
import { errorMessage } from "../../api/http.ts";
import { shopSlotStockApi, WHOLE_DAY, type SlotStock, type SlotStockSheet } from "../../api/shop-slot-stock.ts";
import FormAlert from "../ui/FormAlert.tsx";

type Mode = "slot" | "day";
type Draft = { mode: Mode; day: string; times: Record<string, string> };
type Drafts = Record<string, Draft>;

const inputClass =
  "h-9 w-20 rounded-lg border border-line bg-surface px-2 text-sm text-ink outline-none focus:border-primary";
const units = (value: string) => Math.max(0, Math.min(9999, Math.floor(Number(value) || 0)));

function toDrafts(sheet: SlotStockSheet): Drafts {
  const drafts: Drafts = {};
  for (const product of sheet.products) {
    const day = product.slotStock?.[WHOLE_DAY];
    const times: Record<string, string> = {};
    for (const slot of sheet.slots) {
      const value = day === undefined ? product.slotStock?.[slot.time] : undefined;
      times[slot.time] = value === undefined ? "" : String(value);
    }
    drafts[product.id] = { mode: day === undefined ? "slot" : "day", day: day === undefined ? "" : String(day), times };
  }
  return drafts;
}

function fromDraft(draft: Draft | undefined): SlotStock | null {
  if (!draft) return null;
  if (draft.mode === "day") return draft.day.trim() === "" ? null : { [WHOLE_DAY]: units(draft.day) };
  const out: SlotStock = {};
  for (const [time, value] of Object.entries(draft.times)) if (value.trim() !== "") out[time] = units(value);
  return Object.keys(out).length > 0 ? out : null;
}

function NumberBox({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <input
      type="number"
      min={0}
      max={9999}
      inputMode="numeric"
      aria-label={label}
      placeholder="—"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={inputClass}
    />
  );
}

/**
 * Inventory → Daily slot stock: how many of each product the shop makes, either per delivery time or as one
 * number for the whole day that every time sells from. It refills every day; what is left today is shown.
 * Only shown when the shop turned the feature on.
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

  const patch = (productId: string, change: Partial<Draft>) =>
    setDrafts((current) => ({ ...current, [productId]: { ...current[productId]!, ...change } }));

  return (
    <section className="mb-6 rounded-xl border border-line bg-surface">
      <div className="border-b border-line p-5">
        <h2 className="text-base font-semibold text-ink">Daily slot stock</h2>
        <p className="mt-1 max-w-3xl text-sm text-ink-body">
          How many of each product you make each day. It refills every day by itself. <b>Per time</b>: a number for
          each delivery time (leave a time empty to not sell it then). <b>Whole day</b>: one number for the day that
          every delivery time sells from, e.g. 8 made, 5 sold for 8 AM, then 1 PM and 7 PM show 3 left. Leave it
          empty to sell the product from its normal stock.
        </p>
      </div>
      {error && (
        <div className="px-5 pt-4">
          <FormAlert status="danger">{error}</FormAlert>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-ink-body">
              <th className="px-5 py-3 font-medium">Product</th>
              <th className="px-3 py-3 font-medium">Stock by</th>
              {sheet.slots.map((slot) => (
                <th key={slot.time} className="px-3 py-3 font-medium">
                  {slot.label}
                </th>
              ))}
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody>
            {sheet.products.map((product) => {
              const draft = drafts[product.id] ?? { mode: "slot" as Mode, day: "", times: {} };
              const savedDay = product.slotStock?.[WHOLE_DAY] !== undefined;
              return (
                <tr key={product.id} className="border-b border-line last:border-0">
                  <td className="px-5 py-3">
                    <p className="font-medium text-ink">{product.name}</p>
                    <p className="text-xs text-ink-body">
                      {product.categoryName ?? "No category"}
                      {!product.slotStock ? " · normal stock" : savedDay ? " · whole-day stock" : " · stock per time"}
                    </p>
                  </td>
                  <td className="px-3 py-3 align-top">
                    <select
                      aria-label={`${product.name} stock by`}
                      value={draft.mode}
                      onChange={(event) => patch(product.id, { mode: event.target.value as Mode })}
                      className="h-9 rounded-lg border border-line bg-surface px-2 text-sm text-ink"
                    >
                      <option value="slot">Per time</option>
                      <option value="day">Whole day</option>
                    </select>
                  </td>
                  {draft.mode === "day" ? (
                    <td colSpan={sheet.slots.length} className="px-3 py-3 align-top">
                      <div className="flex items-center gap-2">
                        <NumberBox
                          label={`${product.name} units for the whole day`}
                          value={draft.day}
                          onChange={(day) => patch(product.id, { day })}
                        />
                        <span className="text-xs text-ink-body">per day, shared by all delivery times</span>
                      </div>
                      {savedDay && product.dayLeftToday !== null && (
                        <p className="mt-1 text-xs text-ink-body">{product.dayLeftToday} left today</p>
                      )}
                    </td>
                  ) : (
                    sheet.slots.map((slot) => (
                      <td key={slot.time} className="px-3 py-3 align-top">
                        <NumberBox
                          label={`${product.name} units for ${slot.label}`}
                          value={draft.times[slot.time] ?? ""}
                          onChange={(value) => patch(product.id, { times: { ...draft.times, [slot.time]: value } })}
                        />
                        {product.slotStock && !savedDay && slot.time in product.leftToday && (
                          <p className="mt-1 text-xs text-ink-body">{product.leftToday[slot.time]} left today</p>
                        )}
                      </td>
                    ))
                  )}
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
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
