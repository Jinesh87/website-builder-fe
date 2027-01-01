import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { crmApi } from "../../../api/crm.ts";
import type { PersonDraft } from "../people/use-bill-party.tsx";

/** What a quotation opened from a CRM lead starts with. */
export type LeadPrefill = { leadId: string; referenceId: string; partyId: string | null; details: Partial<PersonDraft> };

/** Param the Leads page adds to open Accounts → Quotations → New for a lead. */
export const FROM_LEAD_PARAM = "fromLead";

/** The lead named in `?fromLead=`, loaded once; `clear` takes the param away when the form is done. */
export function useQuotationFromLead() {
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
      .then(({ lead }) => {
        if (!live) return;
        setPrefill({
          leadId: lead.id,
          referenceId: lead.referenceId,
          partyId: lead.customer?.id ?? null,
          details: { name: lead.name, phone: lead.phone ?? "", email: lead.email ?? "" },
        });
      })
      .catch(() => live && setError("That lead couldn't be opened, so the quotation starts empty."));
    return () => {
      live = false;
    };
  }, [leadId]);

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
