import { Button } from "@heroui/react";
import { Plus, Star } from "lucide-react";
import TextInput from "../../ui/TextInput.tsx";
import type { PhotoUpload } from "./ImageStrip.tsx";
import OptionPhotos from "./OptionPhotos.tsx";
import OptionRow from "./OptionRow.tsx";
import VariantTable from "./VariantTable.tsx";
import { isBirthStarOption, withBirthStar } from "./nakshatra-master.ts";
import { blankOption, type OptionDraft, type SetDraft, type SetPatch } from "./product-draft.ts";

const MAX_OPTIONS = 4;

/** One variant group: its options, the photos that change with them, and the resulting variants. */
export default function VariantGroupEditor({
  set,
  index,
  isGrouped,
  canRemove,
  productName,
  showBirthStar = false,
  upload,
  priceError,
  costError,
  onChange,
  onRemove,
}: {
  set: SetDraft;
  index: number;
  /** The product has more than one group, so this one shows its own heading and price. */
  isGrouped: boolean;
  canRemove: boolean;
  productName: string;
  /** Show the one-click Birth Star (27 nakshatras) button. */
  showBirthStar?: boolean;
  upload: PhotoUpload;
  priceError?: string;
  costError?: string;
  onChange: (patch: SetPatch) => void;
  onRemove: () => void;
}) {
  const canAddBirthStar =
    showBirthStar &&
    !set.options.some(isBirthStarOption) &&
    (set.options.length < MAX_OPTIONS || set.options.some((option) => !option.name.trim() && option.values.length === 0));
  const listedOptions = set.options.filter((option) => option.listOnShop && option.values.length > 0);

  function updateOption(key: string, patch: Partial<OptionDraft>) {
    onChange((current) => ({ options: current.options.map((option) => (option.key === key ? { ...option, ...patch } : option)) }));
  }

  function removeOption(key: string) {
    onChange((current) => ({
      options: current.options.filter((option) => option.key !== key),
      photosBy: current.photosBy === key ? null : current.photosBy,
    }));
  }

  return (
    <section className={isGrouped ? "rounded-xl border border-line p-4" : ""}>
      {isGrouped && (
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-wrap items-end gap-3">
            <h4 className="w-full text-sm font-semibold text-ink">Variant group {index + 1}</h4>
            <div className="w-44">
              <TextInput
                label="Price (₹)"
                name={`set-price-${set.key}`}
                value={set.price}
                onChange={(price) => onChange({ price })}
                placeholder="0.00"
                error={priceError}
                isRequired
              />
            </div>
            <div className="w-44">
              <TextInput
                label="Base price (₹)"
                name={`set-cost-${set.key}`}
                value={set.cost}
                onChange={(cost) => onChange({ cost })}
                placeholder="0.00"
                error={costError}
                isRequired
              />
            </div>
          </div>
          {canRemove && (
            <button type="button" onClick={onRemove} className="text-xs font-medium text-ink-muted hover:text-danger">
              Remove group
            </button>
          )}
        </div>
      )}

      <div className="space-y-3">
        {set.options.map((option, optionIndex) => (
          <OptionRow
            key={option.key}
            option={option}
            index={optionIndex}
            productName={productName}
            listedOptions={listedOptions}
            canListOnShop={!showBirthStar}
            onChange={(patch) => updateOption(option.key, patch)}
            onRemove={() => removeOption(option.key)}
          />
        ))}
        <div className="flex flex-wrap gap-2">
          {set.options.length < MAX_OPTIONS && (
            <Button size="sm" variant="outline" onPress={() => onChange((current) => ({ options: [...current.options, blankOption()] }))}>
              <Plus className="size-3.5" aria-hidden /> {set.options.length === 0 ? "Add an option" : "Add another option"}
            </Button>
          )}
          {canAddBirthStar && (
            <Button size="sm" variant="outline" onPress={() => onChange((current) => ({ options: withBirthStar(current.options) }))}>
              <Star className="size-3.5" aria-hidden /> Add Birth Star (all 27 stars)
            </Button>
          )}
        </div>
      </div>

      <OptionPhotos set={set} productName={productName} upload={upload} onChange={onChange} />
      <VariantTable set={set} productName={productName} upload={upload} onChange={onChange} />
    </section>
  );
}
