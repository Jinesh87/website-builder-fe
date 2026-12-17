import { useCallback, useEffect, useMemo, useState } from "react";
import { Spinner } from "@heroui/react";
import { ChevronLeft, ChevronRight, Search, Sparkles } from "lucide-react";
import { errorMessage } from "../../../api/http.ts";
import {
  formatPoints,
  shopLoyaltyApi,
  type LoyaltyMember,
  type LoyaltyMembersPage,
  type LoyaltySettings,
  type LoyaltySummary,
} from "../../../api/shop-loyalty.ts";
import FormAlert from "../../ui/FormAlert.tsx";
import { formatInr } from "../shop-format.ts";
import LoyaltyMemberDialog from "./LoyaltyMemberDialog.tsx";
import LoyaltySettingsCard from "./LoyaltySettingsCard.tsx";

const SEARCH_WAIT_MS = 300;
const day = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—");

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-lg border border-line px-4 py-3">
      <p className="text-xs text-ink-muted">{label}</p>
      <p className="mt-1 text-xl font-semibold text-ink">{value}</p>
      {note && <p className="text-xs text-ink-muted">{note}</p>}
    </div>
  );
}

/**
 * Shop → Loyalty points: the rules, totals across customers, and each customer's balance and history, where the
 * owner can add or remove points by hand.
 */
export default function ShopLoyaltyPanel({ websiteId }: { websiteId: string }) {
  const api = useMemo(() => shopLoyaltyApi(websiteId), [websiteId]);
  const [settings, setSettings] = useState<LoyaltySettings | null>(null);
  const [summary, setSummary] = useState<LoyaltySummary | null>(null);
  const [members, setMembers] = useState<LoyaltyMembersPage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<LoyaltyMember | null>(null);

  useEffect(() => {
    api
      .settings()
      .then(setSettings)
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [api]);

  const loadTotals = useCallback(() => {
    api
      .summary()
      .then(setSummary)
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [api]);

  const loadMembers = useCallback(() => {
    api
      .members({ search: query, page })
      .then(setMembers)
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [api, query, page]);

  useEffect(loadTotals, [loadTotals]);
  useEffect(loadMembers, [loadMembers]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search);
      setPage(1);
    }, SEARCH_WAIT_MS);
    return () => clearTimeout(timer);
  }, [search]);

  const pages = members ? Math.max(1, Math.ceil(members.total / members.pageSize)) : 1;

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-line bg-surface p-6">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand">
            <Sparkles className="size-5" aria-hidden />
          </span>
          <div className="max-w-2xl">
            <h2 className="text-base font-semibold text-ink">Loyalty points</h2>
            <p className="mt-1 text-sm text-ink-body">
              Reward customers who come back. They see “Earn 45 points” on products and in the cart, use points at
              checkout, and find their balance and history in their account.
            </p>
          </div>
        </div>
        {summary && (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Points given" value={formatPoints(summary.given)} note={`${formatPoints(summary.members)} customers`} />
            <Stat label="Points used" value={formatPoints(summary.used)} />
            <Stat label="Points expired" value={formatPoints(summary.expired)} />
            <Stat
              label="Unused points"
              value={formatPoints(summary.outstanding)}
              note={`Worth ${formatInr(summary.outstandingValuePaise)} at checkout`}
            />
          </div>
        )}
      </section>

      {error && <FormAlert status="danger">{error}</FormAlert>}
      {!settings && !error && (
        <div className="grid place-items-center py-12">
          <Spinner size="sm" />
        </div>
      )}
      {settings && (
        <LoyaltySettingsCard
          api={api}
          settings={settings}
          onSaved={(next) => {
            setSettings(next);
            loadTotals();
          }}
        />
      )}

      <section className="rounded-xl border border-line bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <h3 className="text-sm font-semibold text-ink">Customers</h3>
            <p className="mt-0.5 text-xs text-ink-muted">Biggest balance first. Open someone to see their history or add points.</p>
          </div>
          <label className="relative block w-full sm:w-64">
            <span className="sr-only">Search customers</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name or email"
              className="h-9 w-full rounded-lg border border-ed-border bg-surface pl-9 pr-3 text-sm text-ink focus:border-ed-accent focus:outline-none focus:ring-2 focus:ring-ed-accent/15"
            />
          </label>
        </div>
        {!members && !error && (
          <div className="grid place-items-center py-10">
            <Spinner size="sm" />
          </div>
        )}
        {members && members.items.length === 0 && (
          <p className="px-5 py-10 text-center text-sm text-ink-muted">
            {query ? "No customers match." : "No points yet. Customers earn their first points when an order is delivered."}
          </p>
        )}
        {members && members.items.length > 0 && (
          <>
            <div className="hidden grid-cols-[minmax(0,1fr)_7rem_7rem_7rem_8rem] gap-3 border-b border-line px-5 py-2 text-xs text-ink-muted sm:grid">
              <span>Customer</span>
              <span className="text-right">Balance</span>
              <span className="text-right">Earned</span>
              <span className="text-right">Used</span>
              <span className="text-right">Last activity</span>
            </div>
            <ul className="divide-y divide-line">
              {members.items.map((member) => (
                <li key={member.customerId}>
                  <button
                    type="button"
                    onClick={() => setOpen(member)}
                    className="grid w-full gap-1 px-5 py-3 text-left hover:bg-canvas sm:grid-cols-[minmax(0,1fr)_7rem_7rem_7rem_8rem] sm:items-center sm:gap-3"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-ink">{member.fullName || member.email}</span>
                      <span className="block truncate text-xs text-ink-muted">{member.email}</span>
                    </span>
                    <span className="text-sm font-semibold text-ink sm:text-right">{formatPoints(member.balance)} pts</span>
                    <span className="text-sm text-ink-muted sm:text-right">{formatPoints(member.earned)} earned</span>
                    <span className="text-sm text-ink-muted sm:text-right">{formatPoints(member.used)} used</span>
                    <span className="text-xs text-ink-muted sm:text-right">{day(member.lastActivityAt)}</span>
                  </button>
                </li>
              ))}
            </ul>
            {pages > 1 && (
              <div className="flex items-center justify-end gap-2 border-t border-line px-5 py-3 text-sm text-ink-body">
                <span>
                  Page {page} of {pages}
                </span>
                <button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => setPage(page - 1)} className="grid size-8 place-items-center rounded-lg border border-line disabled:opacity-40">
                  <ChevronLeft className="size-4" />
                </button>
                <button type="button" aria-label="Next page" disabled={page >= pages} onClick={() => setPage(page + 1)} className="grid size-8 place-items-center rounded-lg border border-line disabled:opacity-40">
                  <ChevronRight className="size-4" />
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {open && (
        <LoyaltyMemberDialog
          api={api}
          member={open}
          onClose={() => setOpen(null)}
          onChanged={() => {
            loadMembers();
            loadTotals();
          }}
        />
      )}
    </div>
  );
}
