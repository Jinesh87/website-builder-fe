import { Button, Chip } from "@heroui/react";
import { RotateCcw } from "lucide-react";
import type { AiModelPrice } from "../../api/admin-ai.ts";
import type { ModelPrices } from "./use-model-prices.ts";

function PriceInput({
  label,
  value,
  error,
  disabled,
  onChange,
}: {
  label: string;
  value: string;
  error?: string;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <div
        className={`flex h-9 w-28 items-center rounded-lg border bg-surface shadow-ed-xs focus-within:ring-2 ${
          error ? "border-ed-danger focus-within:ring-ed-danger/15" : "border-ed-border focus-within:border-ed-accent focus-within:ring-ed-accent/15"
        }`}
      >
        <span className="pl-2.5 text-sm text-ink-muted" aria-hidden>
          $
        </span>
        <input
          aria-label={label}
          aria-invalid={Boolean(error)}
          inputMode="decimal"
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value.replace(/[^\d.]/g, ""))}
          className="w-full min-w-0 bg-transparent px-1.5 text-right text-sm text-ink focus:outline-none"
        />
      </div>
      {error && <p className="mt-1 text-xs text-ed-danger">{error}</p>}
    </div>
  );
}

/** The editable price rows. `forCompany`: the default is the platform's price, not the list price. */
export default function ModelPricesTable({ prices, state, forCompany = false }: { prices: AiModelPrice[]; state: ModelPrices; forCompany?: boolean }) {
  const { draft, errors, saving, update, resetToDefault } = state;
  return (
    <table className="w-full text-left text-sm">
      <thead className="sticky top-0 z-10 bg-surface border-b border-line text-xs text-ink-muted">
        <tr>
          <th className="py-2 pr-4 font-medium">Model</th>
          <th className="px-2 py-2 font-medium">Input / 1M</th>
          <th className="px-2 py-2 font-medium">Output / 1M</th>
          <th className="py-2 pl-2" aria-label="Reset" />
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {prices.map((price) => {
          const row = draft[price.id];
          const isDefault =
            Number(row.input) === price.defaultInputPerMillion && Number(row.output) === price.defaultOutputPerMillion;
          return (
            <tr key={price.id} className="align-top">
              <td className="py-3 pr-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-medium text-ink">{price.label}</span>
                  {price.kind === "image" && <Chip size="sm">Image</Chip>}
                  {!isDefault && (
                    <Chip size="sm" color="accent">
                      Custom
                    </Chip>
                  )}
                </div>
                <p className="mt-0.5 font-mono text-xs text-ink-muted">{price.id}</p>
                {!isDefault && (
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {forCompany ? "Platform price" : "List price"} ${price.defaultInputPerMillion} / ${price.defaultOutputPerMillion}
                  </p>
                )}
              </td>
              <td className="px-2 py-3">
                <PriceInput
                  label={`${price.label} input price`}
                  value={row.input}
                  error={errors[price.id]?.input}
                  disabled={saving}
                  onChange={(value) => update(price.id, "input", value)}
                />
              </td>
              <td className="px-2 py-3">
                <PriceInput
                  label={`${price.label} output price`}
                  value={row.output}
                  error={errors[price.id]?.output}
                  disabled={saving}
                  onChange={(value) => update(price.id, "output", value)}
                />
              </td>
              <td className="py-3 pl-2 text-right">
                <Button
                  size="sm"
                  variant="ghost"
                  isIconOnly
                  aria-label={`Reset ${price.label} to ${forCompany ? "platform" : "list"} price`}
                  isDisabled={saving || isDefault}
                  onPress={() => resetToDefault(price)}
                >
                  <RotateCcw className="size-4" aria-hidden />
                </Button>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
