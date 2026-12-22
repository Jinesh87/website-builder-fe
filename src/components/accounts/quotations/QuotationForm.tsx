import { useState } from "react";
import { Button } from "@heroui/react";
import type { AccountsApi, AccountsSettings } from "../../../api/accounts.ts";
import type { QuotationDetail } from "../../../api/accounts-books.ts";
import { errorMessage } from "../../../api/http.ts";
import FormAlert from "../../ui/FormAlert.tsx";
import TextAreaInput from "../../ui/TextAreaInput.tsx";
import { rupeeText, todayInIndia, type DiscountDraft } from "../accounts-draft.ts";
import { BackButton, Card, DateInput } from "../accounts-ui.tsx";
import SaleLinesCard from "../documents/SaleLinesCard.tsx";
import { NO_DISCOUNT, typedLine, useSaleLines, type SaleLine } from "../documents/use-sale-lines.ts";
import BillPartyFields from "../people/BillPartyFields.tsx";
import { EMPTY_PERSON, personDetails, personDraft, useBillParty } from "../people/use-bill-party.tsx";

/** The saved lines as they were offered. Items deleted since are left out. */
function savedLines(quotation: QuotationDetail | null): SaleLine[] {
  return (quotation?.items ?? []).flatMap((line): SaleLine[] => {
    if (line.typed) {
      return [
        typedLine({
          description: line.productName,
          detail: line.variantName,
          quantity: String(line.quantity),
          price: rupeeText(line.pricePaise),
          gst: String(line.gstPercent),
          priceIncludesGst: line.priceIncludesGst,
        }),
      ];
    }
    const variant = line.current?.item.variants.find((row) => row.id === line.current?.variantId);
    if (!line.current || !variant) return [];
    return [{ item: line.current.item, variant, quantity: String(line.quantity), price: rupeeText(line.pricePaise) }];
  });
}

function savedDiscount(quotation: QuotationDetail | null): DiscountDraft {
  const discount = quotation?.discount;
  if (!discount) return NO_DISCOUNT;
  return { type: discount.type, text: discount.type === "amount" ? rupeeText(discount.value) : String(discount.value) };
}

/** A new quotation, or changes to one that is still open. */
export default function QuotationForm({
  api,
  settings,
  quotation,
  onBack,
  onSaved,
}: {
  api: AccountsApi;
  settings: AccountsSettings;
  quotation: QuotationDetail | null;
  onBack: () => void;
  onSaved: (quotation: QuotationDetail) => void;
}) {
  const customer = useBillParty(api, "customer", {
    partyId: quotation?.customerId ?? null,
    details: quotation ? personDraft(quotation.customer) : EMPTY_PERSON,
  });
  const lines = useSaleLines({ lines: savedLines(quotation), discount: savedDiscount(quotation) }, false);
  const [validUntil, setValidUntil] = useState(quotation?.validUntil ?? "");
  const [note, setNote] = useState(quotation?.note ?? "");
  const [terms, setTerms] = useState((quotation ? quotation.terms : settings.quotationTerms) ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const gone = quotation?.items.filter((item) => !item.typed && !item.current) ?? [];
  const ready = customer.details.name.trim() !== "" && lines.ready;

  async function save() {
    if (!ready) return;
    setSaving(true);
    setError(null);
    try {
      const party = await customer.settle();
      if (!party) return;
      const input = {
        customerId: party.partyId,
        saveCustomer: party.save,
        customer: personDetails(customer.details),
        // Always sent, so the price offered stays even if the item's own price changes later.
        items: lines.items().map((item, index) => ("variantId" in item ? { ...item, pricePaise: lines.priced[index]!.price } : item)),
        discount: lines.off.discount,
        validUntil: validUntil || null,
        note: note.trim() || null,
        terms: terms.trim() || null,
      };
      onSaved(quotation ? await api.updateQuotation(quotation.id, input) : await api.createQuotation(input));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <BackButton label={quotation ? quotation.number : "Quotations"} onPress={onBack} />
      {gone.length > 0 && (
        <FormAlert status="warning">{`No longer in your items, so left out below: ${gone.map((item) => item.productName).join(", ")}.`}</FormAlert>
      )}
      <Card title="Customer" text={quotation ? `Changing quotation ${quotation.number}.` : undefined}>
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <BillPartyFields api={api} kind="customer" state={customer} />
        </div>
      </Card>
      <SaleLinesCard
        api={api}
        lines={lines}
        typedDefaults={{ gstPercent: settings.defaultGstPercent, priceIncludesGst: settings.defaultPriceIncludesGst }}
        text="The prices you offer here are kept if the customer says yes."
      />
      <Card title="Offer">
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <DateInput label="Valid until (optional)" value={validUntil} onChange={setValidUntil} min={todayInIndia()} />
          <div className="sm:col-span-2">
            <TextAreaInput label="Note on the quotation (optional)" name="note" rows={2} value={note} onChange={setNote} placeholder="Delivery time, thank you…" />
          </div>
          <div className="sm:col-span-2">
            <TextAreaInput
              label="Terms and conditions (optional)"
              name="terms"
              rows={3}
              value={terms}
              onChange={setTerms}
              placeholder="Printed at the bottom. Set the usual ones under Accounts → Settings."
            />
          </div>
        </div>
      </Card>
      {error && <FormAlert status="danger">{error}</FormAlert>}
      <div className="flex items-center gap-3">
        <Button onPress={() => void save()} isDisabled={!ready || saving} isPending={saving}>
          {quotation ? "Save changes" : "Create quotation"}
        </Button>
        <p className="text-sm text-ink-muted">Stock doesn't change until you make the invoice.</p>
      </div>
      {customer.dialog}
    </div>
  );
}
