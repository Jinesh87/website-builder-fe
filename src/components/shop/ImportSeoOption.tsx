import { useMay } from "../../auth/use-may.ts";
import { Checkbox, Label } from "@heroui/react";

type Props = {
  /** Products that would get AI-written SEO. */
  count: number;
  /** Connects per product: null = not known yet, 0 = own AI key (free). */
  connectsEach: number | null;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

function costText(count: number, connectsEach: number | null): string {
  if (connectsEach === 0) return "Free: uses your own AI key.";
  if (connectsEach === null) return "Uses a small amount of connects for each product.";
  const total = Math.max(0.001, Math.round(count * connectsEach * 1000) / 1000);
  return `About ${total.toLocaleString("en-IN", { maximumFractionDigits: 3 })} connects in all (about ${connectsEach} each).`;
}

/** The import's "Write SEO with AI" tick box, with how many products and roughly what it costs. */
export default function ImportSeoOption({ count, connectsEach, checked, onChange }: Props) {
  // AI spends the owner's connects.
  const { isStaff } = useMay();
  if (count === 0 || isStaff) return null;
  return (
    <div className="rounded-lg border border-line p-3">
      <Checkbox isSelected={checked} onChange={onChange}>
        <Checkbox.Content>
          <Checkbox.Control>
            <Checkbox.Indicator />
          </Checkbox.Control>
          <Label className="text-sm font-medium text-ink">
            Write SEO with AI for {count === 1 ? "the product" : `the ${count} products`} without it
          </Label>
        </Checkbox.Content>
      </Checkbox>
      <p className="mt-1 pl-7 text-xs text-ink-muted">
        After the import, the AI writes each one's search title, description and keywords in the background, about 5 minutes for
        100 products. Products that already have SEO, or get it from the sheet, are left alone. {costText(count, connectsEach)}
      </p>
    </div>
  );
}
