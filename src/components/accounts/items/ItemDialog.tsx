import { useState } from "react";
import type { AccountsApi, AccountsItem, AccountsSettings, ItemType } from "../../../api/accounts.ts";
import { errorMessage } from "../../../api/http.ts";
import { rupeesToPaise } from "../../shop/pos/pos-cart.ts";
import CommonModal from "../../ui/AppModal.tsx";
import FormAlert from "../../ui/FormAlert.tsx";
import SelectInput from "../../ui/SelectInput.tsx";
import TextInput from "../../ui/TextInput.tsx";
import { UnitField } from "../documents/units.tsx";
import { rupeeText } from "../accounts-draft.ts";
import { CheckRow } from "../accounts-ui.tsx";

type VariantDraft = { id: string; name: string; price: string; cost: string; sku: string; barcode: string };

const trimmed = (text: string) => text.trim() || null;

/** Adds or edits a product or service. A product with options (sizes, colours) shows one row of boxes per option. */
export default function ItemDialog({
  api,
  settings,
  item,
  onClose,
  onSaved,
}: {
  api: AccountsApi;
  settings: AccountsSettings;
  /** null = a new item. */
  item: AccountsItem | null;
  onClose: () => void;
  onSaved: (item: AccountsItem) => void;
}) {
  const [type, setType] = useState<ItemType>(item?.type ?? "product");
  const [name, setName] = useState(item?.name ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [unit, setUnit] = useState(item?.unit ?? "");
  const [gst, setGst] = useState(String(item?.gstPercent ?? settings.defaultGstPercent));
  const [includesGst, setIncludesGst] = useState(item?.priceIncludesGst ?? settings.defaultPriceIncludesGst);
  const [listed, setListed] = useState(item?.listed ?? false);
  const [openingStock, setOpeningStock] = useState("");
  const [variants, setVariants] = useState<VariantDraft[]>(
    item?.variants.map((variant) => ({
      id: variant.id,
      name: variant.name,
      price: rupeeText(variant.pricePaise),
      cost: rupeeText(variant.costPaise),
      sku: variant.sku ?? "",
      barcode: variant.barcode ?? "",
    })) ?? [{ id: "new", name: "Standard", price: "", cost: "", sku: "", barcode: "" }],
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isProduct = type === "product";
  const gstPercent = /^\d{1,3}$/.test(gst.trim()) && Number(gst) <= 100 ? Number(gst) : null;
  const stock = openingStock.trim() === "" ? 0 : /^\d+$/.test(openingStock.trim()) ? Number(openingStock) : null;
  const costOk = (text: string) => text.trim() === "" || rupeesToPaise(text) !== null;
  const ready =
    name.trim() !== "" &&
    gstPercent !== null &&
    stock !== null &&
    variants.every((variant) => rupeesToPaise(variant.price) !== null && costOk(variant.cost));

  function setVariant(id: string, patch: Partial<VariantDraft>) {
    setVariants((current) => current.map((variant) => (variant.id === id ? { ...variant, ...patch } : variant)));
  }

  async function save() {
    if (!ready || gstPercent === null || stock === null) return;
    setSaving(true);
    setError(null);
    const base = { name: name.trim(), description: trimmed(description), unit: isProduct ? trimmed(unit) : null, gstPercent, priceIncludesGst: includesGst, listed: isProduct && listed };
    const fields = (variant: VariantDraft) => ({
      pricePaise: rupeesToPaise(variant.price) ?? 0,
      costPaise: rupeesToPaise(variant.cost),
      sku: trimmed(variant.sku),
      barcode: isProduct ? trimmed(variant.barcode) : null,
    });
    try {
      onSaved(
        item
          ? await api.updateItem(item.id, { ...base, variants: variants.map((variant) => ({ id: variant.id, ...fields(variant) })) })
          : await api.createItem({ ...base, ...fields(variants[0]!), type, openingStock: isProduct ? stock : 0 }),
      );
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <CommonModal
      isOpen
      onClose={onClose}
      size="lg"
      title={item ? `Edit ${item.name}` : "Add an item"}
      subtitle="Items are used on invoices and purchases. They stay off your website unless you show them."
      primaryAction={{ label: item ? "Save" : "Add item", onPress: save, isPending: saving, isDisabled: !ready || saving }}
      secondaryAction={{ label: "Cancel", onPress: onClose }}
    >
      <div className="space-y-4">
        {!item && (
          <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Type of item">
            {(
              [
                { value: "product", label: "Product", text: "Something you stock and sell, such as a pipe." },
                { value: "service", label: "Service", text: "Work you charge for, such as fitting. It has no stock." },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={type === option.value}
                onClick={() => setType(option.value)}
                className={`rounded-lg border px-3 py-2.5 text-left ${type === option.value ? "border-ink bg-canvas" : "border-line hover:border-line-strong"}`}
              >
                <span className="block text-sm font-medium text-ink">{option.label}</span>
                <span className="block text-xs text-ink-muted">{option.text}</span>
              </button>
            ))}
          </div>
        )}
        {/* Units are for goods; a service's unit, if any, is typed on the invoice line. */}
        <div className={`grid gap-4 ${isProduct ? "sm:grid-cols-[1fr_10rem]" : ""}`}>
          <TextInput label="Name" name="name" value={name} onChange={setName} isRequired autoFocus />
          {isProduct && <UnitField label="Unit (optional)" value={unit} onChange={setUnit} className="w-full" />}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="GST %" name="gst" value={gst} onChange={setGst} error={gstPercent === null ? "Enter 0 to 100" : undefined} />
          <SelectInput
            label="Prices below"
            value={includesGst ? "in" : "ex"}
            onChange={(value) => setIncludesGst(value === "in")}
            options={[
              { value: "in", label: "Include GST" },
              { value: "ex", label: "Don't include GST" },
            ]}
          />
        </div>
        {variants.map((variant) => (
          <fieldset key={variant.id} className={variants.length > 1 ? "rounded-lg border border-line p-3" : ""}>
            {variants.length > 1 && <legend className="px-1 text-sm font-medium text-ink">{variant.name}</legend>}
            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput
                label="Selling price (₹)"
                name={`price-${variant.id}`}
                value={variant.price}
                onChange={(price) => setVariant(variant.id, { price })}
                isRequired
              />
              <div>
                <TextInput
                  label="Cost price (₹)"
                  name={`cost-${variant.id}`}
                  value={variant.cost}
                  onChange={(cost) => setVariant(variant.id, { cost })}
                  description={variant.cost.trim() ? "What it costs you, without GST. Customers never see it." : undefined}
                  error={costOk(variant.cost) ? undefined : "Enter an amount"}
                />
                {!variant.cost.trim() && <CostHint isProduct={isProduct} />}
              </div>
              {/* Stock codes are for goods. A service keeps any SKU it already has, unseen. */}
              {isProduct && <TextInput label="SKU" name={`sku-${variant.id}`} value={variant.sku} onChange={(sku) => setVariant(variant.id, { sku })} />}
              {isProduct && (
                <TextInput
                  label="Barcode (optional)"
                  name={`barcode-${variant.id}`}
                  value={variant.barcode}
                  onChange={(barcode) => setVariant(variant.id, { barcode })}
                  placeholder="Click here and scan, or type the number"
                  description="The number under the stripes on the pack. Lets you scan it into invoices instead of searching."
                />
              )}
            </div>
          </fieldset>
        ))}
        {!item && isProduct && (
          <TextInput
            label="Units in stock now"
            name="openingStock"
            value={openingStock}
            onChange={setOpeningStock}
            placeholder="0"
            error={stock === null ? "Enter a whole number" : undefined}
          />
        )}
        <TextInput label="Description (optional)" name="description" value={description} onChange={setDescription} />
        {isProduct && (settings.shopOn || listed) && (
          <CheckRow checked={listed} onChange={setListed}>
            Show on my website
            <span className="block text-xs text-ink-muted">Shoppers can see and buy it. Add photos and options under Shop → Products.</span>
          </CheckRow>
        )}
        {error && <FormAlert status="danger">{error}</FormAlert>}
      </div>
    </CommonModal>
  );
}

/** Without a cost price the reports count the item as costing nothing, so they say so before it's saved. */
function CostHint({ isProduct }: { isProduct: boolean }) {
  return isProduct ? (
    <p className="mt-1 text-xs text-amber-700">Leave it empty and profit figures count it as costing you nothing, so they'll look higher than they are.</p>
  ) : (
    <p className="mt-1 text-xs text-ink-muted">Leave it empty if it costs you nothing, such as your own work. Otherwise profit figures look too high.</p>
  );
}
