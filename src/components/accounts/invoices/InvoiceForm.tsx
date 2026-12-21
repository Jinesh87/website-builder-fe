import { useState } from "react";
import { Button } from "@heroui/react";
import { Trash2 } from "lucide-react";
import { PAYMENT_METHODS, type AccountsApi, type AccountsSettings, type InvoiceDetail, type InvoicePaymentMethod } from "../../../api/accounts.ts";
import { errorMessage } from "../../../api/http.ts";
import { rupeesToPaise } from "../../shop/pos/pos-cart.ts";
import { formatInr } from "../../shop/shop-format.ts";
import FormAlert from "../../ui/FormAlert.tsx";
import SelectInput from "../../ui/SelectInput.tsx";
import TextAreaInput from "../../ui/TextAreaInput.tsx";
import TextInput from "../../ui/TextInput.tsx";
import { payablePaise, readDiscount, rupeeText, wholeUnits, type DiscountDraft, type PickedItem } from "../accounts-draft.ts";
import { BackButton, Card, CellInput } from "../accounts-ui.tsx";
import ItemPicker from "../ItemPicker.tsx";

type Line = PickedItem & { quantity: string; price: string };

const trimmed = (text: string) => text.trim() || null;

/** A new invoice: who it's for, what was sold, and whether it's paid already. */
export default function InvoiceForm({
  api,
  settings,
  onBack,
  onCreated,
}: {
  api: AccountsApi;
  settings: AccountsSettings;
  onBack: () => void;
  onCreated: (invoice: InvoiceDetail) => void;
}) {
  const [customer, setCustomer] = useState({ name: "", phone: "", email: "", gstin: "", address: "" });
  const [lines, setLines] = useState<Line[]>([]);
  const [discount, setDiscount] = useState<DiscountDraft>({ type: "amount", text: "" });
  const [note, setNote] = useState("");
  const [method, setMethod] = useState<InvoicePaymentMethod | "">("");
  const [reference, setReference] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const priced = lines.map((line) => {
    const quantity = wholeUnits(line.quantity);
    const price = rupeesToPaise(line.price);
    return {
      line,
      quantity,
      price,
      short: line.item.type === "product" && quantity !== null && quantity > line.variant.quantity,
      totalPaise: quantity !== null && price !== null ? payablePaise(price, line.item) * quantity : 0,
    };
  });
  const subtotal = priced.reduce((sum, row) => sum + row.totalPaise, 0);
  const off = readDiscount(discount, subtotal);
  const linesOk = priced.length > 0 && priced.every((row) => row.quantity !== null && row.price !== null && !row.short);
  const ready = customer.name.trim() !== "" && linesOk && !off.error;

  const setField = (key: keyof typeof customer) => (value: string) => setCustomer((current) => ({ ...current, [key]: value }));

  function add(picked: PickedItem) {
    setLines((current) => {
      const index = current.findIndex((line) => line.variant.id === picked.variant.id);
      if (index < 0) return [...current, { ...picked, quantity: "1", price: rupeeText(picked.variant.pricePaise) }];
      return current.map((line, at) => (at === index ? { ...line, quantity: String((wholeUnits(line.quantity) ?? 0) + 1) } : line));
    });
  }

  const setLine = (variantId: string, patch: Partial<Line>) =>
    setLines((current) => current.map((line) => (line.variant.id === variantId ? { ...line, ...patch } : line)));

  async function create() {
    if (!ready) return;
    setSaving(true);
    setError(null);
    try {
      onCreated(
        await api.createInvoice({
          customer: {
            name: customer.name.trim(),
            phone: trimmed(customer.phone),
            email: trimmed(customer.email),
            gstin: trimmed(customer.gstin),
            address: trimmed(customer.address),
          },
          items: priced.map(({ line, quantity, price }) => ({
            variantId: line.variant.id,
            quantity: quantity!,
            pricePaise: price === line.variant.pricePaise ? null : price,
          })),
          discount: off.discount,
          note: trimmed(note),
          payment: method ? { method, reference: trimmed(reference) } : null,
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
      <BackButton label="Invoices" onPress={onBack} />
      {!settings.business.gstin && (
        <FormAlert status="warning">Your GSTIN isn't set, so it won't be on the invoice. Add it under Accounts → Settings.</FormAlert>
      )}
      <Card title="Customer" text={`This will be invoice ${settings.nextInvoiceLabel}.`}>
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <TextInput label="Name" name="customerName" value={customer.name} onChange={setField("name")} isRequired autoFocus />
          <TextInput label="Phone" name="customerPhone" type="tel" value={customer.phone} onChange={setField("phone")} />
          <TextInput label="Email" name="customerEmail" type="email" value={customer.email} onChange={setField("email")} />
          <TextInput
            label="GSTIN"
            name="customerGstin"
            value={customer.gstin}
            onChange={(value) => setField("gstin")(value.toUpperCase())}
            description="Only if the customer is a business."
          />
          <div className="sm:col-span-2">
            <TextAreaInput label="Address" name="customerAddress" rows={2} value={customer.address} onChange={setField("address")} />
          </div>
        </div>
      </Card>

      <Card title="Items" text="Change a price here to charge something different on this invoice only.">
        <div className="p-5">
          <ItemPicker api={api} onPick={add} />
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
                {priced.map(({ line, quantity, price, short, totalPaise }) => (
                  <tr key={line.variant.id}>
                    <td className="max-w-64 px-5 py-3">
                      <p className="truncate font-medium text-ink">
                        {line.item.name}
                        {line.variant.name !== "Standard" && ` (${line.variant.name})`}
                      </p>
                      <p className={`text-xs ${short ? "text-danger" : "text-ink-muted"}`}>
                        {line.item.type === "service" ? "Service" : short ? `Only ${line.variant.quantity} in stock` : `${line.variant.quantity} in stock`}
                      </p>
                    </td>
                    <td className="px-3 py-3 text-right">
                      <CellInput
                        label={`Quantity of ${line.item.name}`}
                        width="w-20"
                        value={line.quantity}
                        invalid={quantity === null || short}
                        onChange={(value) => setLine(line.variant.id, { quantity: value })}
                      />
                    </td>
                    <td className="px-3 py-3 text-right">
                      <CellInput
                        label={`Price of ${line.item.name}`}
                        width="w-28"
                        value={line.price}
                        invalid={price === null}
                        onChange={(value) => setLine(line.variant.id, { price: value })}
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
          <div className="text-right">
            {off.paise > 0 && (
              <p className="text-sm text-ink-muted">
                {formatInr(subtotal)} − {formatInr(off.paise)}
              </p>
            )}
            <p className="text-xs text-ink-muted">Total, GST included</p>
            <p className="text-2xl font-semibold tabular-nums text-ink">{formatInr(subtotal - off.paise)}</p>
          </div>
        </div>
      </Card>

      <Card title="Payment and note">
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <SelectInput
            label="Payment"
            value={method}
            onChange={setMethod}
            options={[{ value: "", label: "Not paid yet" }, ...PAYMENT_METHODS.map(({ value, label }) => ({ value, label: `Paid by ${label.toLowerCase().replace("upi", "UPI")}` }))]}
          />
          {method && <TextInput label="Payment reference (optional)" name="reference" value={reference} onChange={setReference} />}
          <div className="sm:col-span-2">
            <TextAreaInput label="Note on the invoice (optional)" name="note" rows={2} value={note} onChange={setNote} placeholder="Bank details, warranty, thank you…" />
          </div>
        </div>
      </Card>

      {error && <FormAlert status="danger">{error}</FormAlert>}
      <div className="flex items-center gap-3">
        <Button onPress={() => void create()} isDisabled={!ready || saving} isPending={saving}>
          Create invoice
        </Button>
        <p className="text-sm text-ink-muted">Products are taken out of stock. An invoice can't be edited later, only cancelled.</p>
      </div>
    </div>
  );
}
