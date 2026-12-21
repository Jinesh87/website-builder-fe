import type { AccountsApi } from "../../../api/accounts.ts";
import type { PartyKind } from "../../../api/accounts-books.ts";
import TextAreaInput from "../../ui/TextAreaInput.tsx";
import TextInput from "../../ui/TextInput.tsx";
import { CheckRow } from "../accounts-ui.tsx";
import PersonPicker from "./PersonPicker.tsx";
import { EMPTY_PERSON, personDraft, type BillPartyState, type PersonDraft } from "./use-bill-party.tsx";

/** The customer or supplier of a bill: pick a saved one, or type the details. */
export default function BillPartyFields({ api, kind, state }: { api: AccountsApi; kind: PartyKind; state: BillPartyState }) {
  const { partyId, setPartyId, details, setDetails, save, setSave } = state;
  const setField = (key: keyof PersonDraft) => (value: string) => setDetails((current) => ({ ...current, [key]: value }));
  const isCustomer = kind === "customer";

  return (
    <>
      <div className="sm:col-span-2">
        {partyId ? (
          <p className="flex h-9 items-center gap-3 text-sm text-ink-body">
            From your {kind} list. Changes here are for this bill only.
            <button
              type="button"
              className="font-medium text-ink underline"
              onClick={() => {
                setPartyId(null);
                setDetails(EMPTY_PERSON);
              }}
            >
              Choose someone else
            </button>
          </p>
        ) : (
          <PersonPicker
            api={api}
            kind={kind}
            onPick={(party) => {
              setPartyId(party.id);
              setDetails(personDraft(party));
            }}
          />
        )}
      </div>
      <TextInput label="Name" name={`${kind}Name`} value={details.name} onChange={setField("name")} isRequired />
      <TextInput label="Phone" name={`${kind}Phone`} type="tel" value={details.phone} onChange={setField("phone")} />
      {isCustomer && <TextInput label="Email" name="customerEmail" type="email" value={details.email} onChange={setField("email")} />}
      <TextInput
        label="GSTIN"
        name={`${kind}Gstin`}
        value={details.gstin}
        onChange={(value) => setField("gstin")(value.toUpperCase())}
        description={isCustomer ? "Only if the customer is a business." : undefined}
      />
      {isCustomer && (
        <div className="sm:col-span-2">
          <TextAreaInput label="Address" name="customerAddress" rows={2} value={details.address} onChange={setField("address")} />
        </div>
      )}
      {!partyId && (
        <div className="self-center sm:col-span-2">
          <CheckRow checked={save} onChange={setSave}>
            Save to my {kind} list
          </CheckRow>
        </div>
      )}
    </>
  );
}
