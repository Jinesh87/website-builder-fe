import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { AccountsApi } from "../../../api/accounts.ts";
import { crmApi } from "../../../api/crm.ts";
import type { PersonDraft } from "../people/use-bill-party.tsx";

/** What a quotation opened from a CRM lead starts with. */
export type LeadPrefill = { leadId: string; referenceId: string; partyId: string | null; details: Partial<PersonDraft> };

/** Param the Leads page adds to open Accounts → Quotations → New for a lead. */
export const FROM_LEAD_PARAM = "fromLead";

/**
 * The lead named in `?fromLead=`, loaded once; `clear` takes the param away when the form is done. A lead that is
 * already a customer starts with the customer's saved details (phone, address…), not the lead's.
 */
export function useQuotationFromLead(api: AccountsApi) {
  const [searchParams, setSearchParams] = useSearchParams();
  const leadId = searchParams.get(FROM_LEAD_PARAM);
  const [prefill, setPrefill] = useState<LeadPrefill | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!leadId) {
      setPrefill(null);
      return;
    }
    let live = true;
    crmApi
      .get(leadId)
      .then(async ({ lead }) => {
        const fromLead = { name: lead.name, phone: lead.phone ?? "", email: lead.email ?? "" };
        // The customer may have been removed from Accounts since: then start from the lead.
        const party = lead.customer ? await api.party("customer", lead.customer.id).catch(() => null) : null;
        if (!live) return;
        setPrefill({
          leadId: lead.id,
          referenceId: lead.referenceId,
          partyId: party?.id ?? null,
          details: party
            ? { name: party.name, phone: party.phone ?? "", email: party.email ?? "", gstin: party.gstin ?? "", address: party.address ?? "" }
            : fromLead,
        });
      })
      .catch(() => live && setError("That lead couldn't be opened, so the quotation starts empty."));
    return () => {
      live = false;
    };
  }, [leadId, api]);

  const clear = useCallback(() => {
    setPrefill(null);
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        params.delete(FROM_LEAD_PARAM);
        return params;
      },
      { replace: true },
    );
  }, [setSearchParams]);

  return { prefill, error, clear };
}
