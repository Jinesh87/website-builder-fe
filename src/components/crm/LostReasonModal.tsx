import { useState } from "react";
import CommonModal from "../ui/CommonModal.tsx";

type Props = { leadName: string; isPending: boolean; onCancel: () => void; onConfirm: (reason: string) => void };

/** Asked when a lead is dragged to Lost on the board. */
export default function LostReasonModal({ leadName, isPending, onCancel, onConfirm }: Props) {
  const [reason, setReason] = useState("");
  return (
    <CommonModal
      isOpen
      onClose={onCancel}
      size="sm"
      title={`Mark ${leadName} as lost?`}
      primaryAction={{ label: "Mark lost", onPress: () => onConfirm(reason.trim()), isPending, isDisabled: !reason.trim() || isPending }}
      secondaryAction={{ label: "Cancel", onPress: onCancel }}
    >
      <label className="block text-sm">
        <span className="mb-1 block font-medium text-ink">Why was it lost?</span>
        <input
          autoFocus
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          maxLength={300}
          placeholder="e.g. Price too high, chose another company, no reply"
          className="h-9 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink"
        />
      </label>
    </CommonModal>
  );
}
