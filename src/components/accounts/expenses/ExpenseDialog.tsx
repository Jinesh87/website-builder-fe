import { useState } from "react";
import { PAYMENT_METHODS, type AccountsApi, type InvoicePaymentMethod } from "../../../api/accounts.ts";
import { EXPENSE_CATEGORIES, type Expense } from "../../../api/accounts-books.ts";
import { errorMessage } from "../../../api/http.ts";
import { rupeesToPaise } from "../../shop/pos/pos-cart.ts";
import CommonModal from "../../ui/AppModal.tsx";
import FormAlert from "../../ui/FormAlert.tsx";
import SelectInput from "../../ui/SelectInput.tsx";
import TextInput from "../../ui/TextInput.tsx";
import { rupeeText, todayInIndia } from "../accounts-draft.ts";
import { DateInput } from "../accounts-ui.tsx";
import { trimmed } from "../people/use-bill-party.tsx";

/** Adds or edits an expense. */
export default function ExpenseDialog({
  api,
  expense,
  onClose,
  onSaved,
}: {
  api: AccountsApi;
  /** null = a new one. */
  expense: Expense | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    category: expense?.category ?? "rent",
    amount: rupeeText(expense?.amountPaise ?? null),
    gst: expense?.gstPaise ? rupeeText(expense.gstPaise) : "",
    spentOn: expense?.spentOn ?? todayInIndia(),
    method: (expense?.method ?? "cash") as InvoicePaymentMethod,
    paidTo: expense?.paidTo ?? "",
    reference: expense?.reference ?? "",
    note: expense?.note ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set =
    <Key extends keyof typeof form>(key: Key) =>
    (value: (typeof form)[Key]) =>
      setForm((current) => ({ ...current, [key]: value }));

  const amountPaise = rupeesToPaise(form.amount);
  const gstPaise = form.gst.trim() ? rupeesToPaise(form.gst) : 0;
  const gstError = gstPaise === null ? "Enter an amount" : amountPaise && gstPaise >= amountPaise ? "More than the amount" : undefined;

  async function save() {
    if (!amountPaise || gstPaise === null) return;
    setSaving(true);
    setError(null);
    const input = {
      category: form.category,
      amountPaise,
      gstPaise,
      spentOn: form.spentOn,
      method: form.method,
      paidTo: trimmed(form.paidTo),
      reference: trimmed(form.reference),
      note: trimmed(form.note),
    };
    try {
      if (expense) await api.updateExpense(expense.id, input);
      else await api.createExpense(input);
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  return (
    <CommonModal
      isOpen
      onClose={onClose}
      size="lg"
      title={expense ? "Edit expense" : "Add an expense"}
      subtitle="Money spent on running the business. Goods you sell go under Purchases."
      subtitleClassName="whitespace-normal!"
      primaryAction={{
        label: expense ? "Save" : "Add expense",
        onPress: save,
        isPending: saving,
        isDisabled: saving || !amountPaise || Boolean(gstError) || !form.spentOn,
      }}
      secondaryAction={{ label: "Cancel", onPress: onClose }}
    >
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectInput label="For" value={form.category} onChange={set("category")} options={EXPENSE_CATEGORIES} />
          <DateInput label="Date" value={form.spentOn} onChange={set("spentOn")} max={todayInIndia()} />
          <TextInput label="Amount (₹)" name="amount" value={form.amount} onChange={set("amount")} isRequired autoFocus />
          <TextInput
            label="GST in it (₹, optional)"
            name="gst"
            value={form.gst}
            onChange={set("gst")}
            error={gstError}
            description="Only if the bill shows GST."
          />
          <SelectInput label="Paid by" value={form.method} onChange={set("method")} options={PAYMENT_METHODS} />
          <TextInput label="Paid to (optional)" name="paidTo" value={form.paidTo} onChange={set("paidTo")} />
          <TextInput label="Reference (optional)" name="reference" value={form.reference} onChange={set("reference")} />
          <TextInput label="Note (optional)" name="note" value={form.note} onChange={set("note")} />
        </div>
        {error && <FormAlert status="danger">{error}</FormAlert>}
      </div>
    </CommonModal>
  );
}
