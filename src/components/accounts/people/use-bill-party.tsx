import { useRef, useState } from "react";
import type { AccountsApi } from "../../../api/accounts.ts";
import type { PartyKind, PartyRow } from "../../../api/accounts-books.ts";
import { openParty } from "./PersonPicker.tsx";
import SamePersonDialog from "./SamePersonDialog.tsx";

export type PersonDraft = { name: string; phone: string; email: string; gstin: string; address: string };
export const EMPTY_PERSON: PersonDraft = { name: "", phone: "", email: "", gstin: "", address: "" };

export const trimmed = (text: string) => text.trim() || null;
export const personDetails = (draft: PersonDraft) => ({
  name: draft.name.trim(),
  phone: trimmed(draft.phone),
  email: trimmed(draft.email),
  gstin: trimmed(draft.gstin),
  address: trimmed(draft.address),
});
export const personDraft = (person: { [Key in keyof PersonDraft]?: string | null }): PersonDraft => ({
  name: person.name ?? "",
  phone: person.phone ?? "",
  email: person.email ?? "",
  gstin: person.gstin ?? "",
  address: person.address ?? "",
});

/** Who the bill is for: someone chosen from the list, or a new person to save (or not). Null = go back to the form. */
export type BillParty = { partyId: string | null; save: boolean };

/** The person on a new bill, and the "is this the same person?" question before someone is added twice. */
export function useBillParty(api: AccountsApi, kind: PartyKind, initial: { partyId: string | null; details: PersonDraft } = { partyId: null, details: EMPTY_PERSON }) {
  const [partyId, setPartyId] = useState(initial.partyId);
  const [details, setDetails] = useState(initial.details);
  const [save, setSave] = useState(true);
  const [found, setFound] = useState<PartyRow[] | null>(null);
  const answer = useRef<((party: BillParty | null | Promise<BillParty>) => void) | null>(null);

  /** Call right before saving the bill. */
  async function settle(): Promise<BillParty | null> {
    if (partyId) return { partyId, save: false };
    if (!save) return { partyId: null, save: false };
    const { phone, email, gstin } = personDetails(details);
    const same = phone || email || gstin ? await api.lookalikes(kind, { phone, email, gstin }) : [];
    if (same.length === 0) return { partyId: null, save: true };
    setFound(same);
    return new Promise((resolve) => (answer.current = resolve));
  }

  function reply(party: BillParty | null | Promise<BillParty>) {
    setFound(null);
    answer.current?.(party);
    answer.current = null;
  }

  const dialog = found && (
    <SamePersonDialog
      kind={kind}
      name={details.name.trim()}
      found={found}
      onSame={(row) => reply(openParty(api, kind, row).then((party) => ({ partyId: party.id, save: false })))}
      onNew={() => reply({ partyId: null, save: true })}
      onClose={() => reply(null)}
    />
  );

  return { partyId, setPartyId, details, setDetails, save, setSave, settle, dialog };
}

export type BillPartyState = ReturnType<typeof useBillParty>;
