import { useState } from "react";
import type { AccountsApi, AccountsSettings, PaymentDetails } from "../../api/accounts.ts";
import { ApiError, errorMessage, type FieldIssue } from "../../api/http.ts";
import TextInput from "../ui/TextInput.tsx";
import { Card, SaveRow, type SaveMessage } from "./accounts-ui.tsx";

type Field = keyof PaymentDetails;

/** The messages for the payment fields, which the server reports under "payment". */
function fieldErrors(err: unknown): Partial<Record<Field, string>> {
  if (!(err instanceof ApiError) || !Array.isArray(err.details)) return {};
  const errors: Partial<Record<Field, string>> = {};
  for (const issue of err.details as FieldIssue[]) {
    const [group, field] = issue.path ?? [];
    if (group === "payment" && typeof field === "string" && !errors[field as Field]) errors[field as Field] = issue.message;
  }
  return errors;
}

/** Accounts → Settings: the bank account and UPI ID printed on invoices, with a UPI QR code for the amount due. */
export default function PaymentDetailsForm({
  api,
  settings,
  onSaved,
}: {
  api: AccountsApi;
  settings: AccountsSettings;
  onSaved: (settings: AccountsSettings) => void;
}) {
  const [form, setForm] = useState<Record<Field, string>>(() => {
    const { accountName, bankName, accountNumber, ifsc, branch, upiId } = settings.payment;
    return { accountName: accountName ?? "", bankName: bankName ?? "", accountNumber: accountNumber ?? "", ifsc: ifsc ?? "", branch: branch ?? "", upiId: upiId ?? "" };
  });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [message, setMessage] = useState<SaveMessage>(null);
  const [saving, setSaving] = useState(false);
  const field = (key: Field, clean: (value: string) => string = (value) => value) => ({
    name: key,
    value: form[key],
    error: errors[key],
    onChange: (value: string) => setForm((current) => ({ ...current, [key]: clean(value) })),
  });

  async function save() {
    setSaving(true);
    setMessage(null);
    setErrors({});
    try {
      const payment = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, value.trim() || null])) as PaymentDetails;
      onSaved(await api.saveSettings({ payment }));
      setMessage({ status: "success", text: "Saved. Invoices with money due now show how to pay." });
    } catch (err) {
      const found = fieldErrors(err);
      setErrors(found);
      setMessage({ status: "danger", text: Object.keys(found).length > 0 ? "Check the details marked above." : errorMessage(err) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card
      title="Payment details"
      text="Printed on invoices that still have money due, under How to pay. With a UPI ID, the invoice also gets a QR code for the amount due."
    >
      <div className="grid gap-4 p-5 sm:grid-cols-2">
        <TextInput label="UPI ID" placeholder="yourname@okaxis" description="Customers scan the QR code and pay the exact amount." {...field("upiId", (value) => value.trim())} />
        <TextInput label="Account name" {...field("accountName")} />
        <TextInput label="Account number" {...field("accountNumber", (value) => value.replace(/\s/g, ""))} />
        <TextInput label="IFSC" placeholder="SBIN0001234" {...field("ifsc", (value) => value.toUpperCase().replace(/\s/g, ""))} />
        <TextInput label="Bank" {...field("bankName")} />
        <TextInput label="Branch" {...field("branch")} />
        <SaveRow saving={saving} message={message} onSave={save} />
      </div>
    </Card>
  );
}
