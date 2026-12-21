import { useState } from "react";
import { PAYMENT_METHODS, type InvoicePaymentMethod, type NewBillPayment } from "../../../api/accounts.ts";
import SelectInput from "../../ui/SelectInput.tsx";
import TextInput from "../../ui/TextInput.tsx";
import { readBillPayment } from "../accounts-draft.ts";

/** Whether a new bill is paid already, in full or in part. */
export function useBillPayment(totalPaise: number) {
  const [draft, setDraft] = useState<{ method: InvoicePaymentMethod | ""; amount: string; reference: string }>({ method: "", amount: "", reference: "" });
  const { amountPaise, error } = readBillPayment(draft, totalPaise);
  const payment: NewBillPayment | null = draft.method ? { method: draft.method, reference: draft.reference.trim() || null, amountPaise } : null;
  return { draft, setDraft, error, payment };
}

export default function BillPaymentFields({ state }: { state: ReturnType<typeof useBillPayment> }) {
  const { draft, setDraft, error } = state;
  const setField = (key: "amount" | "reference") => (value: string) => setDraft((current) => ({ ...current, [key]: value }));
  return (
    <>
      <SelectInput
        label="Payment"
        value={draft.method}
        onChange={(method) => setDraft((current) => ({ ...current, method }))}
        options={[
          { value: "", label: "Not paid yet" },
          ...PAYMENT_METHODS.map(({ value, label }) => ({ value, label: `Paid by ${value === "upi" ? label : label.toLowerCase()}` })),
        ]}
      />
      {draft.method && (
        <>
          <TextInput
            label="Amount paid (₹)"
            name="paidAmount"
            value={draft.amount}
            onChange={setField("amount")}
            placeholder="All of it"
            error={error ?? undefined}
            description="Leave empty if everything is paid."
          />
          <TextInput label="Payment reference (optional)" name="reference" value={draft.reference} onChange={setField("reference")} />
        </>
      )}
    </>
  );
}
