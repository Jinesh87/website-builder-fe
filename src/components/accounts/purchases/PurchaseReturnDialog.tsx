import { useState } from "react";
import { itemLabel, type AccountsApi, type PurchaseDetail } from "../../../api/accounts.ts";
import { errorMessage } from "../../../api/http.ts";
import CommonModal from "../../ui/AppModal.tsx";
import FormAlert from "../../ui/FormAlert.tsx";
import TextInput from "../../ui/TextInput.tsx";
import { wholeUnits } from "../accounts-draft.ts";
import { CellInput } from "../accounts-ui.tsx";

/** Goods sent back to the supplier; their units leave stock. */
export default function PurchaseReturnDialog({
  api,
  purchase,
  onClose,
  onDone,
}: {
  api: AccountsApi;
  purchase: PurchaseDetail;
  onClose: () => void;
  onDone: (purchase: PurchaseDetail) => void;
}) {
  const [units, setUnits] = useState<Record<string, string>>({});
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const rows = purchase.items
    .map((item) => {
      const left = item.quantity - item.returnedQuantity;
      const text = (units[item.id] ?? "").trim();
      const quantity = text === "" || text === "0" ? 0 : wholeUnits(text);
      return { item, left, quantity, invalid: quantity === null || quantity > left };
    })
    .filter((row) => row.left > 0);
  const chosen = rows.flatMap(({ item, quantity }) => (quantity ? [{ itemId: item.id, quantity }] : []));
  const ready = chosen.length > 0 && rows.every((row) => !row.invalid);

  async function save() {
    setSaving(true);
    setError(null);
    try {
      onDone(await api.returnPurchase(purchase.id, { items: chosen, note: note.trim() || null }));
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
      size="md"
      title={`Return goods to ${purchase.supplierName}`}
      subtitle="Enter how many go back. They are taken out of your stock."
      primaryAction={{ label: "Return goods", onPress: save, isPending: saving, isDisabled: !ready || saving }}
      secondaryAction={{ label: "Cancel", onPress: onClose }}
    >
      <div className="space-y-4">
        <ul className="divide-y divide-line rounded-lg border border-line">
          {rows.map(({ item, left, invalid }) => (
            <li key={item.id} className="flex items-center justify-between gap-3 px-3 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-sm text-ink">{itemLabel(item)}</p>
                <p className={`text-xs ${invalid ? "text-danger" : "text-ink-muted"}`}>Up to {left}</p>
              </div>
              <CellInput
                label={`Units of ${itemLabel(item)} to return`}
                width="w-20"
                value={units[item.id] ?? ""}
                invalid={invalid}
                onChange={(value) => setUnits((current) => ({ ...current, [item.id]: value }))}
              />
            </li>
          ))}
        </ul>
        <TextInput label="Reason (optional)" name="note" value={note} onChange={setNote} placeholder="Damaged, wrong size…" />
        {error && <FormAlert status="danger">{error}</FormAlert>}
      </div>
    </CommonModal>
  );
}
