import { useState } from "react";
import type { AccountsApi, AccountsSettings } from "../../api/accounts.ts";
import { errorMessage } from "../../api/http.ts";
import SelectInput from "../ui/SelectInput.tsx";
import TextAreaInput from "../ui/TextAreaInput.tsx";
import { Card, SaveRow, type SaveMessage } from "./accounts-ui.tsx";

/** The usual payment terms, offered in this order; a saved number not in the list is added to it. */
const TERM_DAYS = [0, 7, 15, 30, 45, 60, 90];
export const termsLabel = (days: number) => (days === 0 ? "Due on receipt" : `${days} days`);

/** Accounts → Settings: how long customers get to pay, and the terms printed on invoices and quotations. */
export default function PaymentTermsForm({
  api,
  settings,
  onSaved,
}: {
  api: AccountsApi;
  settings: AccountsSettings;
  onSaved: (settings: AccountsSettings) => void;
}) {
  const [days, setDays] = useState(String(settings.paymentTermsDays));
  const [invoiceTerms, setInvoiceTerms] = useState(settings.invoiceTerms ?? "");
  const [quotationTerms, setQuotationTerms] = useState(settings.quotationTerms ?? "");
  const [message, setMessage] = useState<SaveMessage>(null);
  const [saving, setSaving] = useState(false);
  const choices = [...new Set([...TERM_DAYS, settings.paymentTermsDays])].sort((a, b) => a - b);

  async function save() {
    setSaving(true);
    setMessage(null);
    try {
      onSaved(await api.saveSettings({ paymentTermsDays: Number(days), invoiceTerms: invoiceTerms.trim() || null, quotationTerms: quotationTerms.trim() || null }));
      setMessage({ status: "success", text: "Saved. New invoices and quotations start with these." });
    } catch (err) {
      setMessage({ status: "danger", text: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card title="Payment terms" text="What new invoices and quotations start with. You can change them on each one.">
      <div className="grid gap-4 p-5 sm:grid-cols-2">
        <SelectInput
          label="Time to pay"
          value={days}
          onChange={setDays}
          options={choices.map((value) => ({ value: String(value), label: termsLabel(value) }))}
        />
        <div className="hidden sm:block" />
        <TextAreaInput
          label="Terms on invoices"
          name="invoiceTerms"
          rows={4}
          value={invoiceTerms}
          onChange={setInvoiceTerms}
          placeholder="Goods once sold won't be taken back. Interest of 18% a year on late payments…"
        />
        <TextAreaInput
          label="Terms on quotations"
          name="quotationTerms"
          rows={4}
          value={quotationTerms}
          onChange={setQuotationTerms}
          placeholder="Prices valid for 30 days. Delivery in 7 days from order…"
        />
        <SaveRow saving={saving} message={message} onSave={save} />
      </div>
    </Card>
  );
}
