import type { PartyKind, PartyRow } from "../../../api/accounts-books.ts";
import CommonModal from "../../ui/AppModal.tsx";

/** Asks whether the person being added is one already in the list. Nobody is joined without a yes. */
export default function SamePersonDialog({
  kind,
  name,
  found,
  onSame,
  onNew,
  onClose,
}: {
  kind: PartyKind;
  name: string;
  found: PartyRow[];
  onSame: (row: PartyRow) => void;
  onNew: () => void;
  onClose: () => void;
}) {
  return (
    <CommonModal
      isOpen
      onClose={onClose}
      size="sm"
      title="Is this the same person?"
      subtitle={`Your ${kind} list has the same phone, email or GSTIN.`}
      subtitleClassName="whitespace-normal!"
      primaryAction={{ label: `No, add ${name} as new`, onPress: onNew }}
      secondaryAction={{ label: "Go back", onPress: onClose }}
    >
      <ul className="space-y-2">
        {found.map((row) => (
          <li key={row.partyId ?? row.shopCustomerId}>
            <button type="button" onClick={() => onSame(row)} className="w-full rounded-lg border border-line px-3 py-2.5 text-left hover:border-line-strong hover:bg-canvas">
              <span className="block text-sm font-medium text-ink">Yes, it's {row.name}</span>
              <span className="block text-xs text-ink-muted">{[row.phone, row.email, row.onWebsite && "website customer"].filter(Boolean).join(" · ")}</span>
            </button>
          </li>
        ))}
      </ul>
    </CommonModal>
  );
}
