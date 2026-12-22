import { Button } from "@heroui/react";
import { Trash2 } from "lucide-react";
import { formatInr } from "../../shop/shop-format.ts";
import SelectInput from "../../ui/SelectInput.tsx";
import { CellInput } from "../accounts-ui.tsx";
import { UnitField } from "./units.tsx";
import { gstPercentOf, type SaleLines, type TypedLine } from "./use-sale-lines.ts";

/** A line typed on the bill: what it is, how many, the price and its GST. */
export default function TypedLineRow({
  line,
  row,
  lines,
}: {
  line: TypedLine;
  row: SaleLines["priced"][number];
  lines: Pick<SaleLines, "change" | "remove">;
}) {
  const name = line.description.trim() || "the typed line";
  const change = (patch: Partial<TypedLine>) => lines.change(line.key, patch);
  return (
    <tr>
      <td className="px-5 py-3">
        <div className="space-y-1.5">
          <CellInput
            text
            label="What it is"
            placeholder="What it is, e.g. Fitting labour"
            width="w-full min-w-48"
            value={line.description}
            invalid={line.description.trim() === ""}
            onChange={(description) => change({ description })}
          />
          <CellInput
            text
            label={`More detail for ${name}`}
            placeholder="More detail (optional)"
            width="w-full min-w-48"
            value={line.detail}
            onChange={(detail) => change({ detail })}
          />
        </div>
      </td>
      <td className="px-3 py-3 text-right align-top">
        <div className="flex justify-end gap-1.5">
          <CellInput label={`Quantity of ${name}`} width="w-16" value={line.quantity} invalid={row.quantity === null} onChange={(quantity) => change({ quantity })} />
          <UnitField ariaLabel={`Unit of ${name}`} value={line.unit} onChange={(unit) => change({ unit })} />
        </div>
      </td>
      <td className="px-3 py-3 text-right align-top">
        <CellInput label={`Price of ${name}`} width="w-28" value={line.price} invalid={row.price === null} onChange={(price) => change({ price })} />
      </td>
      <td className="px-3 py-3 text-right align-top">
        <div className="flex justify-end gap-1.5">
          <CellInput label={`GST % of ${name}`} width="w-14" value={line.gst} invalid={gstPercentOf(line.gst) === null} onChange={(gst) => change({ gst })} />
          <SelectInput
            ariaLabel={`Is GST included in the price of ${name}`}
            className="w-32"
            value={line.priceIncludesGst ? "in" : "ex"}
            onChange={(value) => change({ priceIncludesGst: value === "in" })}
            options={[
              { value: "in", label: "% included" },
              { value: "ex", label: "% extra" },
            ]}
          />
        </div>
      </td>
      <td className="px-3 py-3 text-right align-top font-medium tabular-nums text-ink">{formatInr(row.totalPaise)}</td>
      <td className="px-5 py-3 text-right align-top">
        <Button size="sm" variant="ghost" isIconOnly aria-label={`Remove ${name}`} onPress={() => lines.remove(line.key)}>
          <Trash2 className="size-4" aria-hidden />
        </Button>
      </td>
    </tr>
  );
}
