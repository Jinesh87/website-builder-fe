import { Button } from "@heroui/react";
import { Plus, Trash2 } from "lucide-react";
import type { AccountsApi } from "../../../api/accounts.ts";
import { formatInr } from "../../shop/shop-format.ts";
import SelectInput from "../../ui/SelectInput.tsx";
import TextInput from "../../ui/TextInput.tsx";
import { Card, CellInput } from "../accounts-ui.tsx";
import ItemPicker from "../ItemPicker.tsx";
import { UnitField } from "./units.tsx";
import TypedLineRow from "./TypedLineRow.tsx";
import type { SaleLines, TypedLineDefaults } from "./use-sale-lines.ts";

/** The items, prices and discount of an invoice or quotation: picked from the item list, or typed on the bill. */
export default function SaleLinesCard({
  api,
  lines,
  text,
  typedDefaults,
}: {
  api: AccountsApi;
  lines: SaleLines;
  text: string;
  typedDefaults: TypedLineDefaults;
}) {
  const { priced, subtotal, off, totalPaise, discount, setDiscount, change, remove } = lines;
  const typeLine = (
    <Button variant="outline" onPress={() => lines.addTyped(typedDefaults)}>
      <Plus className="size-4" strokeWidth={3} aria-hidden />
      Type a line
    </Button>
  );
  return (
    <Card title="Items" text={text}>
      <div className="flex flex-wrap items-start gap-2 p-5">
        <div className="min-w-64 flex-1">
          <ItemPicker api={api} onPick={lines.add} />
        </div>
        {priced.length === 0 && typeLine}
      </div>
      {priced.length > 0 && (
        <div className="overflow-x-auto border-t border-line">
          <table className="w-full min-w-[42rem] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs text-ink-muted">
                <th className="px-5 py-2 font-medium">Item</th>
                <th className="px-3 py-2 text-right font-medium">Quantity</th>
                <th className="px-3 py-2 text-right font-medium">Price each (₹)</th>
                <th className="px-3 py-2 text-right font-medium">GST</th>
                <th className="px-3 py-2 text-right font-medium">Total</th>
                <th className="px-5 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {priced.map((row) => {
                const { line, quantity, price, available, short, totalPaise } = row;
                if (line.typed) return <TypedLineRow key={row.key} line={line} row={row} lines={lines} />;
                return (
                  <tr key={line.variant.id}>
                    <td className="max-w-64 px-5 py-3">
                      <p className="truncate font-medium text-ink">
                        {line.item.name}
                        {line.variant.name !== "Standard" && ` (${line.variant.name})`}
                      </p>
                      <p className={`text-xs ${short ? "text-danger" : "text-ink-muted"}`}>
                        {line.item.type === "service" ? "Service" : short ? `Only ${available} in stock` : `${available} in stock`}
                      </p>
                    </td>
                    <td className="px-3 py-3 text-right">
                      <div className="flex justify-end gap-1.5">
                        <CellInput
                          label={`Quantity of ${line.item.name}`}
                          width="w-16"
                          value={line.quantity}
                          invalid={quantity === null || short}
                          onChange={(value) => change(row.key, { quantity: value })}
                        />
                        <UnitField ariaLabel={`Unit of ${line.item.name}`} value={line.unit} onChange={(value) => change(row.key, { unit: value })} />
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right">
                      <CellInput
                        label={`Price of ${line.item.name}`}
                        width="w-28"
                        value={line.price}
                        invalid={price === null}
                        onChange={(value) => change(row.key, { price: value })}
                      />
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-right text-ink-body">
                      {line.item.gstPercent}% {line.item.priceIncludesGst ? "included" : "extra"}
                    </td>
                    <td className="px-3 py-3 text-right font-medium tabular-nums text-ink">{formatInr(totalPaise)}</td>
                    <td className="px-5 py-3 text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        isIconOnly
                        aria-label={`Remove ${line.item.name}`}
                        onPress={() => remove(row.key)}
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {/* Once there are lines, it moves under them, straight below where it was. */}
      {priced.length > 0 && <div className="flex justify-end border-t border-line px-5 py-3">{typeLine}</div>}
      <div className="flex flex-wrap items-end justify-between gap-4 border-t border-line p-5">
        <div className="flex items-end gap-2">
          <div className="w-28">
            <TextInput
              label="Discount"
              name="discount"
              value={discount.text}
              onChange={(text) => setDiscount((current) => ({ ...current, text }))}
              error={off.error ?? undefined}
            />
          </div>
          <SelectInput
            ariaLabel="Discount type"
            className="w-20"
            value={discount.type}
            onChange={(type) => setDiscount((current) => ({ ...current, type }))}
            options={[
              { value: "amount", label: "₹" },
              { value: "percent", label: "%" },
            ]}
          />
        </div>
        <dl className="grid min-w-52 grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-sm text-ink-muted">
          {off.paise > 0 && (
            <>
              <dt>Subtotal</dt>
              <dd className="text-right tabular-nums text-ink-body">{formatInr(subtotal)}</dd>
              <dt>Discount</dt>
              <dd className="text-right tabular-nums text-ink-body">−{formatInr(off.paise)}</dd>
            </>
          )}
          <dt className="self-end">Total, GST included</dt>
          <dd className="text-right text-2xl font-semibold tabular-nums text-ink">{formatInr(totalPaise)}</dd>
        </dl>
      </div>
    </Card>
  );
}
