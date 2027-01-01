import { useEffect, useRef, useState } from "react";
import { Button } from "@heroui/react";
import { Link } from "react-router-dom";
import { CircleCheck, FilePlus2, UserCheck, UserPlus } from "lucide-react";
import type { QuotationStatus } from "../../api/accounts-books.ts";
import type { Lead, LeadQuotation } from "../../api/crm.ts";
import { crmExtrasApi, type CustomerChoice, type CustomerMatch } from "../../api/crm-extras.ts";
import { errorMessage } from "../../api/http.ts";
import { useAuth } from "../../auth/auth-context.ts";
import { useMay } from "../../auth/use-may.ts";
import QuotationStatusBadge from "../accounts/quotations/QuotationStatusBadge.tsx";
import { FROM_LEAD_PARAM } from "../accounts/quotations/use-quotation-from-lead.ts";
import { formatInr } from "../shop/shop-format.ts";

const accountsLink = (websiteId: string, query: Record<string, string>) => `/accounts?${new URLSearchParams({ website: websiteId, ...query }).toString()}`;

type Props = { lead: Lead; quotations: LeadQuotation[]; onChanged: () => void; onError: (message: string | null) => void };

/** The lead as a customer: turn it into an Accounts customer (without adding anyone twice) and make quotations for it. */
export default function LeadSalesCard({ lead, quotations, onChanged, onError }: Props) {
  const { user } = useAuth();
  const { may } = useMay();
  const [matches, setMatches] = useState<CustomerMatch[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  // Shown in the card itself: a message at the top of the window is out of sight down here.
  const [done, setDone] = useState<string | null>(null);
  const matchesRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matches) matchesRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [matches]);
  const accountsOn = Boolean(user?.client?.accountsFeatureEnabled);
  const canSee = accountsOn && may("accounts.view");
  const canQuote = accountsOn && may("accounts.edit");

  async function startConvert() {
    setBusy("check");
    onError(null);
    try {
      const found = await crmExtrasApi.customerMatches(lead.id);
      if (found.length === 0) await convert({});
      else setMatches(found);
    } catch (err) {
      onError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  async function convert(choice: CustomerChoice) {
    setBusy(choice.partyId ?? choice.shopCustomerId ?? "new");
    onError(null);
    try {
      const updated = await crmExtrasApi.convert(lead.id, choice);
      setMatches(null);
      setDone(choice.partyId || choice.shopCustomerId ? `Linked to ${updated.customer?.name ?? "the customer"}.` : `${lead.name} is now a customer.`);
      onChanged();
    } catch (err) {
      onError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  if (!accountsOn && quotations.length === 0) {
    if (user?.role !== "CLIENT") return null;
    return (
      <p className="rounded-xl border border-dashed border-line px-4 py-3 text-sm text-ink-muted">
        Install <Link to="/apps" className="text-brand hover:underline">Accounts</Link> to turn leads into customers and send them quotations.
      </p>
    );
  }

  return (
    <section className="rounded-xl border border-line">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className={`grid size-8 shrink-0 place-items-center rounded-full ${lead.customer ? "bg-emerald-50 text-emerald-700" : "bg-canvas text-ink-muted"}`}>
            {lead.customer ? <UserCheck className="size-4" aria-hidden /> : <UserPlus className="size-4" aria-hidden />}
          </span>
          <div className="min-w-0 text-sm">
            <p className="font-medium text-ink">{lead.customer ? "Customer" : "Not a customer yet"}</p>
            <p className="truncate text-ink-muted">
              {lead.customer ? (
                canSee ? (
                  <Link to={accountsLink(lead.websiteId, { section: "customers", customer: lead.customer.id })} className="text-brand hover:underline">
                    {lead.customer.name} in Accounts
                  </Link>
                ) : (
                  lead.customer.name
                )
              ) : (
                "Add them to your customers when they're ready to buy."
              )}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {!lead.customer && accountsOn && !matches && (
            <Button size="sm" variant="secondary" isPending={busy === "check" || busy === "new"} onPress={() => void startConvert()}>
              <UserPlus className="size-4" aria-hidden /> Convert to customer
            </Button>
          )}
          {canQuote && (
            <Link
              to={accountsLink(lead.websiteId, { section: "quotations", [FROM_LEAD_PARAM]: lead.id })}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand px-3 text-sm font-medium text-white hover:bg-brand-hover"
            >
              <FilePlus2 className="size-4" aria-hidden /> New quotation
            </Link>
          )}
        </div>
      </div>

      {done && lead.customer && (
        <p className="flex items-center gap-2 border-t border-line bg-emerald-50/60 px-4 py-2 text-sm text-emerald-800" role="status">
          <CircleCheck className="size-4" aria-hidden /> {done}
        </p>
      )}

      {matches && (
        <div ref={matchesRef} className="space-y-2 border-t border-line bg-amber-50/50 px-4 py-3">
          <p className="text-sm text-ink">
            {matches.length === 1 ? "A customer" : `${matches.length} customers`} with the same phone or email already {matches.length === 1 ? "exists" : "exist"}. Is it the same person?
          </p>
          {matches.map((match) => (
            <div key={match.partyId ?? match.shopCustomerId} className="flex items-center justify-between gap-3 rounded-lg border border-line bg-surface px-3 py-2 text-sm">
              <span className="min-w-0 flex-1">
                <span className="font-medium text-ink">{match.name}</span>
                <span className="text-ink-muted"> · {[match.phone, match.email].filter(Boolean).join(" · ")}</span>
                {match.onWebsite && <span className="ml-1.5 rounded bg-canvas px-1.5 py-0.5 text-[11px] text-ink-muted">Website account</span>}
              </span>
              <Button size="sm" className="shrink-0" isPending={busy === (match.partyId ?? match.shopCustomerId)} onPress={() => void convert(match.partyId ? { partyId: match.partyId } : { shopCustomerId: match.shopCustomerId })}>
                Same person
              </Button>
            </div>
          ))}
          <div className="flex gap-2 pt-1">
            <Button size="sm" variant="secondary" isPending={busy === "new"} onPress={() => void convert({})}>
              No, add as a new customer
            </Button>
            <Button size="sm" variant="ghost" onPress={() => setMatches(null)}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {quotations.length > 0 && (
        <ul className="divide-y divide-line border-t border-line">
          {quotations.map((quotation) => {
            const row = (
              <>
                <span className="font-medium text-ink">{quotation.number}</span>
                <QuotationStatusBadge status={quotation.status as QuotationStatus} />
                <span className="ml-auto font-medium text-ink">{formatInr(quotation.totalPaise)}</span>
                <span className="w-24 text-right text-xs text-ink-muted">{new Date(quotation.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
              </>
            );
            return (
              <li key={quotation.id}>
                {canSee ? (
                  <Link to={accountsLink(lead.websiteId, { section: "quotations", quotation: quotation.id })} className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-canvas">
                    {row}
                  </Link>
                ) : (
                  <div className="flex items-center gap-3 px-4 py-2.5 text-sm">{row}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
