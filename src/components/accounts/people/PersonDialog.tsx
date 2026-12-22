import { useState } from "react";
import type { AccountsApi } from "../../../api/accounts.ts";
import type { Party, PartyKind, PartyRow } from "../../../api/accounts-books.ts";
import { errorMessage } from "../../../api/http.ts";
import CommonModal from "../../ui/AppModal.tsx";
import FormAlert from "../../ui/FormAlert.tsx";
import TextAreaInput from "../../ui/TextAreaInput.tsx";
import TextInput from "../../ui/TextInput.tsx";
import { openParty } from "./PersonPicker.tsx";
import SamePersonDialog from "./SamePersonDialog.tsx";
import { personDetails, personDraft, trimmed } from "./use-bill-party.tsx";

/** Adds or edits a customer or supplier. */
export default function PersonDialog({
  api,
  kind,
  person,
  onClose,
  onSaved,
}: {
  api: AccountsApi;
  kind: PartyKind;
  /** null = a new one. */
  person: Party | null;
  onClose: () => void;
  onSaved: (party: Party) => void;
}) {
  const [draft, setDraft] = useState(personDraft(person ?? {}));
  const [note, setNote] = useState(person?.note ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [found, setFound] = useState<PartyRow[] | null>(null);
  const setField = (key: keyof typeof draft) => (value: string) => setDraft((current) => ({ ...current, [key]: value }));

  async function run(work: () => Promise<Party | null>) {
    setSaving(true);
    setError(null);
    try {
      const saved = await work();
      if (saved) onSaved(saved);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const input = { ...personDetails(draft), note: trimmed(note) };
  const create = () => run(() => api.createParty(kind, input));
  const save = () =>
    run(async () => {
      if (person) return api.updateParty(kind, person.id, input);
      const same = input.phone || input.email || input.gstin ? await api.lookalikes(kind, input) : [];
      if (same.length === 0) return api.createParty(kind, input);
      setFound(same);
      return null;
    });

  if (found) {
    return (
      <SamePersonDialog
        kind={kind}
        name={input.name}
        found={found}
        onSame={(row) => {
          setFound(null);
          void run(() => openParty(api, kind, row));
        }}
        onNew={() => {
          setFound(null);
          void create();
        }}
        onClose={() => setFound(null)}
      />
    );
  }
  return (
    <CommonModal
      isOpen
      onClose={onClose}
      size="lg"
      title={person ? `Edit ${person.name}` : `Add a ${kind}`}
      subtitle={person ? "Bills already made keep the details they were made with." : "They get no message and no website account."}
      subtitleClassName="whitespace-normal!"
      primaryAction={{ label: person ? "Save" : `Add ${kind}`, onPress: save, isPending: saving, isDisabled: saving || !input.name }}
      secondaryAction={{ label: "Cancel", onPress: onClose }}
    >
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="Name" name="name" value={draft.name} onChange={setField("name")} isRequired autoFocus />
          <TextInput label="Phone" name="phone" type="tel" value={draft.phone} onChange={setField("phone")} />
          <TextInput label="Email" name="email" type="email" value={draft.email} onChange={setField("email")} />
          <TextInput label="GSTIN" name="gstin" value={draft.gstin} onChange={(value) => setField("gstin")(value.toUpperCase())} />
        </div>
        <TextAreaInput label="Address" name="address" rows={2} value={draft.address} onChange={setField("address")} />
        <TextAreaInput label="Note (only you see this)" name="note" rows={2} value={note} onChange={setNote} />
        {error && <FormAlert status="danger">{error}</FormAlert>}
      </div>
    </CommonModal>
  );
}
