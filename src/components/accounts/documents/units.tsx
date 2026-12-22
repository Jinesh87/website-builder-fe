import { ComboBox, Input, Label, ListBox, type Key } from "@heroui/react";

/** Units offered as you type; any other word can be typed too. */
export const UNITS = ["pcs", "nos", "kg", "g", "litre", "ml", "m", "ft", "sq.ft", "sq.m", "box", "set", "pair", "hour", "day", "job"];

/** A quantity as it is shown: "2 kg", or just "2" without a unit. */
export const quantityText = (quantity: number, unit: string | null | undefined) => (unit ? `${quantity} ${unit}` : String(quantity));

/**
 * What a quantity is counted in: pick a common unit or type your own. Drawn in the app's own dropdown style.
 * Without `label` it is the small box used in a line of an invoice or quotation.
 */
export function UnitField({
  value,
  onChange,
  label,
  ariaLabel,
  className = "w-24",
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  ariaLabel?: string;
  className?: string;
}) {
  const typed = value.trim().toLowerCase();
  // All of them while the box shows a unit already chosen, so the list is useful when opened.
  const options = UNITS.filter((unit) => !typed || UNITS.includes(typed) || unit.includes(typed));
  return (
    <ComboBox
      aria-label={label ? undefined : ariaLabel}
      className={`${className} text-ink`}
      allowsCustomValue
      allowsEmptyCollection
      menuTrigger="focus"
      inputValue={value}
      onInputChange={onChange}
      defaultFilter={() => true}
      onSelectionChange={(key: Key | null) => key != null && onChange(String(key))}
    >
      {label && <Label className="mb-1 block text-sm font-medium text-ink">{label}</Label>}
      <ComboBox.InputGroup className="flex h-9 items-center rounded-lg border border-ed-border bg-surface text-sm text-ink shadow-ed-xs transition-all duration-150 hover:border-ed-border-strong focus-within:border-ed-accent focus-within:ring-2 focus-within:ring-ed-accent/15">
        <Input placeholder={label ? "pcs, kg, hour…" : "Unit"} className="min-w-0 flex-1 bg-transparent px-2.5 outline-none placeholder:text-ink-muted" />
        <ComboBox.Trigger className="pr-1.5 text-ink-muted" />
      </ComboBox.InputGroup>
      <ComboBox.Popover className="z-(--z-ed-popover) max-h-60 min-w-(--trigger-width) overflow-hidden rounded-lg border border-ed-border bg-surface text-ink shadow-ed-pop">
        <ListBox className="max-h-60 overflow-y-auto overscroll-contain p-1 outline-none">
          {options.map((unit) => (
            <ListBox.Item
              key={unit}
              id={unit}
              textValue={unit}
              className="flex cursor-pointer items-center rounded-md px-2.5 py-1.5 text-sm text-ink outline-none data-[focused=true]:bg-canvas data-[selected=true]:bg-ed-accent-soft data-[selected=true]:font-medium data-[selected=true]:text-ed-accent"
            >
              {unit}
            </ListBox.Item>
          ))}
        </ListBox>
      </ComboBox.Popover>
    </ComboBox>
  );
}
