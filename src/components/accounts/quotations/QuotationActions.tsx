import { useState } from "react";
import { Button } from "@heroui/react";
import { Check, FileText, Pencil, Send, Undo2, X } from "lucide-react";
import type { QuotationAction, QuotationDetail } from "../../../api/accounts-books.ts";
import CommonModal from "../../ui/AppModal.tsx";
import TextInput from "../../ui/TextInput.tsx";

/**
 * The buttons under a quotation, by where it stands. A draft can be changed freely; once sent it is locked, and
 * changing it makes a new version.
 */
export default function QuotationActions({
  quotation,
  busy,
  onAction,
  onEdit,
  onInvoice,
}: {
  quotation: QuotationDetail;
  busy: boolean;
  onAction: (action: QuotationAction, reason?: string | null) => void;
  onEdit: () => void;
  onInvoice: () => void;
}) {
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState("");
  const { status } = quotation;
  if (status === "invoiced") return null;
  const sent = status === "sent" || status === "expired";
  const answered = status === "accepted" || status === "declined";

  return (
    <div className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-3">
      {status === "draft" && (
        <>
          <Button size="sm" variant="outline" onPress={onEdit}>
            <Pencil className="size-4" aria-hidden /> Edit
          </Button>
          <Button size="sm" variant="outline" onPress={() => onAction("sent")} isDisabled={busy}>
            <Send className="size-4" aria-hidden /> Mark as sent
          </Button>
        </>
      )}
      {(sent || answered) && (
        <Button size="sm" variant="ghost" onPress={onEdit}>
          <Pencil className="size-4" aria-hidden /> New version
        </Button>
      )}
      {answered && (
        <Button size="sm" variant="ghost" onPress={() => onAction("reopen")} isDisabled={busy}>
          <Undo2 className="size-4" aria-hidden /> Undo {status === "accepted" ? "accepted" : "declined"}
        </Button>
      )}
      {(sent || status === "accepted") && (
        <Button size="sm" variant="outline" onPress={() => setDeclining(true)} isDisabled={busy}>
          <X className="size-4" aria-hidden /> Customer said no
        </Button>
      )}
      {sent && (
        <Button size="sm" variant="outline" onPress={() => onAction("accepted")} isDisabled={busy}>
          <Check className="size-4" aria-hidden /> Customer accepted
        </Button>
      )}
      {(sent || status === "accepted") && (
        <Button size="sm" onPress={onInvoice}>
          <FileText className="size-4" aria-hidden /> Make invoice
        </Button>
      )}
      {declining && (
        <CommonModal
          isOpen
          onClose={() => setDeclining(false)}
          size="sm"
          title="The customer said no"
          primaryAction={{
            label: "Mark as declined",
            isDisabled: busy,
            onPress: () => {
              setDeclining(false);
              onAction("declined", reason.trim() || null);
            },
          }}
          secondaryAction={{ label: "Close", onPress: () => setDeclining(false) }}
        >
          <TextInput label="Why (optional)" name="declineReason" value={reason} onChange={setReason} placeholder="Price too high, went elsewhere…" />
        </CommonModal>
      )}
    </div>
  );
}
