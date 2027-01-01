import { useState } from "react";
import { Button } from "@heroui/react";
import { Eye } from "lucide-react";
import type { AccountsApi, AccountsSettings } from "../../../api/accounts.ts";
import type { QuotationDetail } from "../../../api/accounts-books.ts";
import { errorMessage } from "../../../api/http.ts";
import FormAlert from "../../ui/FormAlert.tsx";
import TextAreaInput from "../../ui/TextAreaInput.tsx";
import { rupeeText, todayInIndia, type DiscountDraft } from "../accounts-draft.ts";
import { BackButton, Card, DateInput } from "../accounts-ui.tsx";
import SettingsLink, { SettingsHints } from "../SettingsLink.tsx";
import PreviewDialog from "../documents/PreviewDialog.tsx";
import SaleLinesCard from "../documents/SaleLinesCard.tsx";
import { NO_DISCOUNT, typedLine, useSaleLines, type SaleLine } from "../documents/use-sale-lines.ts";
import BillPartyFields from "../people/BillPartyFields.tsx";
import { EMPTY_PERSON, personDetails, personDraft, useBillParty } from "../people/use-bill-party.tsx";
import type { LeadPrefill } from "./use-quotation-from-lead.ts";

/** The saved lines as they were offered. Items deleted since are left out. */
function savedLines(quotation: QuotationDetail | null): SaleLine[] {
  return (quotation?.items ?? []).flatMap((line): SaleLine[] => {
    if (line.typed) {
      return [
        typedLine({
          description: line.productName,
          detail: line.variantName,
          quantity: String(line.quantity),
          unit: line.unit ?? "",
          price: rupeeText(line.pricePaise),
          gst: String(line.gstPercent),
          priceIncludesGst: line.priceIncludesGst,
        }),
      ];
    }
    const variant = line.current?.item.variants.find((row) => row.id === line.current?.variantId);
    if (!line.current || !variant) return [];
    return [{ item: line.current.item, variant, quantity: String(line.quantity), unit: line.unit ?? "", price: rupeeText(line.pricePaise) }];
  });
}

function savedDiscount(quotation: QuotationDetail | null): DiscountDraft {
  const discount = quotation?.discount;
  if (!discount) return NO_DISCOUNT;
  return { type: discount.type, text: discount.type === "amount" ? rupeeText(discount.value) : String(discount.value) };
}

/** A draft is changed as it is; a sent one is kept as it was, and saving makes the next version as a draft. */
function changingText(quotation: QuotationDetail): string {
  if (quotation.status === "draft") return `Changing quotation ${quotation.number}.`;
  return `${quotation.number} was sent, so it is kept as it was. Saving makes ${nextNumber(quotation)}, a new draft.`;
}

/** The number the quotation has once saved: the same for a draft, the next version for a sent one. */
function nextNumber(quotation: QuotationDetail): string {
  return quotation.status === "draft" ? quotation.number : `${quotation.number.replace(/-R\d+$/, "")}-R${quotation.revision + 1}`;
}

/** A new quotation, or changes to one that is still open. */
export default function QuotationForm({
  api,
  settings,
  quotation,
  onBack,
  onSaved,
  fromLead,
}: {
  api: AccountsApi;
  settings: AccountsSettings;
  quotation: QuotationDetail | null;
  onBack: () => void;
  onSaved: (quotation: QuotationDetail) => void;
  /** A new quotation opened from a CRM lead: its customer is filled in and the quotation remembers the lead. */
  fromLead?: LeadPrefill;
}) {
  const customer = useBillParty(api, "customer", {
    partyId: quotation?.customerId ?? fromLead?.partyId ?? null,
    details: quotation ? personDraft(quotation.customer) : fromLead ? personDraft(fromLead.details) : EMPTY_PERSON,
  });
  const lines = useSaleLines({ lines: savedLines(quotation), discount: savedDiscount(quotation) }, false);
  const [validUntil, setValidUntil] = useState(quotation?.validUntil ?? "");
  const [note, setNote] = useState(quotation?.note ?? "");
  const [terms, setTerms] = useState((quotation ? quotation.terms : settings.quotationTerms) ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewing, setPreviewing] = useState(false);
  const gone = quotation?.items.filter((item) => !item.typed && !item.current) ?? [];
  const ready = customer.details.name.trim() !== "" && lines.ready;

  const formInput = (party: { partyId: string | null; save: boolean }) => ({
    customerId: party.partyId,
    saveCustomer: party.save,
    customer: personDetails(customer.details),
    // Always sent, so the price offered stays even if the item's own price changes later.
    items: lines.items().map((item, index) => ("variantId" in item ? { ...item, pricePaise: lines.priced[index]!.price } : item)),
    discount: lines.off.discount,
    validUntil: validUntil || null,
    note: note.trim() || null,
    terms: terms.trim() || null,
  });

  async function save() {
    if (!ready) return;
    setSaving(true);
    setError(null);
    try {
      const party = await customer.settle();
      if (!party) return;
      const input = formInput(party);
      onSaved(quotation ? await api.updateQuotation(quotation.id, input) : await api.createQuotation({ ...input, leadId: fromLead?.leadId ?? null }));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <BackButton label={quotation ? quotation.number : "Quotations"} onPress={onBack} />
      {fromLead && (
        <p className="rounded-lg border border-brand/20 bg-brand-soft/40 px-4 py-2.5 text-sm text-ink">
          For lead <strong>{fromLead.referenceId}</strong>. It will show on the lead, and the lead becomes this customer.
        </p>
      )}
      {!settings.business.gstin && (
        <FormAlert status="warning">
          <SettingsHints kind="quotation" gstin={settings.business.gstin} canPay />
        </FormAlert>
      )}
      {gone.length > 0 && (
        <FormAlert status="warning">{`No longer in your items, so left out below: ${gone.map((item) => item.productName).join(", ")}.`}</FormAlert>
      )}
      <Card title="Customer" text={quotation ? changingText(quotation) : undefined}>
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
              placeholder="Printed at the bottom."
            />
            <p className="mt-1 text-xs text-ink-muted">
              New quotations start with the usual terms from <SettingsLink />.
            </p>
          </div>
        </div>
      </Card>
      {error && <FormAlert status="danger">{error}</FormAlert>}
      <div className="flex items-center gap-3">
        <Button onPress={() => void save()} isDisabled={!ready || saving} isPending={saving}>
          {quotation ? "Save changes" : "Create quotation"}
        </Button>
        <Button variant="outline" onPress={() => setPreviewing(true)} isDisabled={!ready || saving}>
          <Eye className="size-4" aria-hidden /> Preview
        </Button>
        <p className="text-sm text-ink-muted">Stock doesn't change until you make the invoice.</p>
      </div>
      {previewing && (
        <PreviewDialog
          title={quotation ? `Quotation ${nextNumber(quotation)}` : "New quotation"}
          load={() => api.previewQuotation(quotation?.id ?? null, formInput({ partyId: customer.partyId, save: false }))}
          saveLabel={quotation ? "Save changes" : "Create quotation"}
          saving={saving}
          onSave={() => {
            setPreviewing(false);
            void save();
          }}
          onClose={() => setPreviewing(false)}
        />
      )}
      {customer.dialog}
    </div>
  );
}
