import { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Spinner } from "@heroui/react";
import { ChevronLeft, ChevronRight, Gift, Plus, Search } from "lucide-react";
import { errorMessage } from "../../../api/http.ts";
import {
  GIFT_STATUS_FILTERS,
  GIFT_STATUS_TONE,
  shopGiftCardsApi,
  type GiftCardPage,
  type GiftCardSettings,
  type GiftCardStatus,
  type GiftCardSummary,
} from "../../../api/shop-gift-cards.ts";
import FormAlert from "../../ui/FormAlert.tsx";
import SelectInput from "../../ui/SelectInput.tsx";
import { formatInr } from "../shop-format.ts";
import GiftCardDialog from "./GiftCardDialog.tsx";
import GiftCardIssueDialog from "./GiftCardIssueDialog.tsx";
import GiftCardSettingsCard from "./GiftCardSettingsCard.tsx";

const SEARCH_WAIT_MS = 300;
const day = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-lg border border-line px-4 py-3">
      <p className="text-xs text-ink-muted">{label}</p>
      <p className="mt-1 text-xl font-semibold text-ink">{value}</p>
      {note && <p className="text-xs text-ink-muted">{note}</p>}
    </div>
  );
}

/** Shop → Gift cards: totals, settings, and every card with its status, where the owner can issue cards by hand. */
export default function ShopGiftCardsPanel({ websiteId, clientId, shopName }: { websiteId: string; clientId: string; shopName: string }) {
  const api = useMemo(() => shopGiftCardsApi(websiteId), [websiteId]);
  const [settings, setSettings] = useState<GiftCardSettings | null>(null);
  const [summary, setSummary] = useState<GiftCardSummary | null>(null);
  const [cards, setCards] = useState<GiftCardPage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<GiftCardStatus | "">("");
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState<string | null>(null);
  const [issuing, setIssuing] = useState(false);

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

  const loadCards = useCallback(() => {
    api
      .list({ search: query, status, page })
      .then(setCards)
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [api, query, status, page]);

  useEffect(loadTotals, [loadTotals]);
  useEffect(loadCards, [loadCards]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search);
      setPage(1);
    }, SEARCH_WAIT_MS);
    return () => clearTimeout(timer);
  }, [search]);

  const pages = cards ? Math.max(1, Math.ceil(cards.total / cards.pageSize)) : 1;
  const refresh = () => {
    loadCards();
    loadTotals();
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-line bg-surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand">
              <Gift className="size-5" aria-hidden />
            </span>
            <div className="max-w-2xl">
              <h2 className="text-base font-semibold text-ink">Gift cards</h2>
              <p className="mt-1 text-sm text-ink-body">
                Customers buy cards from their account and send them to friends by email. Each card has a code that works at
                checkout until its balance is used up.
              </p>
            </div>
          </div>
          <Button size="sm" onPress={() => setIssuing(true)}>
            <Plus className="size-4" aria-hidden />
            Issue a card
          </Button>
        </div>
        {summary && (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat
              label="Sold online"
              value={formatInr(summary.soldPaise)}
              note={`${summary.soldCount} card${summary.soldCount === 1 ? "" : "s"}${summary.issuedCount ? ` · ${formatInr(summary.issuedPaise)} issued by hand` : ""}`}
            />
            <Stat label="Spent at checkout" value={formatInr(summary.redeemedPaise)} />
            <Stat
              label="Still on cards"
              value={formatInr(summary.outstandingPaise)}
              note={summary.scheduledCount ? `${summary.scheduledCount} waiting to be sent` : "Customers can still spend this"}
            />
            <Stat label="Expired unused" value={formatInr(summary.expiredPaise)} />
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
        <GiftCardSettingsCard api={api} clientId={clientId} websiteId={websiteId} settings={settings} shopName={shopName} onSaved={setSettings} />
      )}

      <section className="rounded-xl border border-line bg-surface">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <h3 className="text-sm font-semibold text-ink">Cards</h3>
            <p className="mt-0.5 text-xs text-ink-muted">Newest first. Open a card to see its history, resend it, or disable it.</p>
          </div>
          <div className="flex w-full flex-wrap items-end gap-2 sm:w-auto">
            <div className="w-44">
              <SelectInput
                label="Status"
                value={status}
                onChange={(value) => {
                  setStatus(value as GiftCardStatus | "");
                  setPage(1);
                }}
                options={GIFT_STATUS_FILTERS}
              />
            </div>
            <label className="relative block w-full sm:w-64">
              <span className="sr-only">Search gift cards</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Code, name or email"
                className="h-9 w-full rounded-lg border border-ed-border bg-surface pl-9 pr-3 text-sm text-ink focus:border-ed-accent focus:outline-none focus:ring-2 focus:ring-ed-accent/15"
              />
            </label>
          </div>
        </div>
        {!cards && !error && (
          <div className="grid place-items-center py-10">
            <Spinner size="sm" />
          </div>
        )}
        {cards && cards.cards.length === 0 && (
          <p className="px-5 py-10 text-center text-sm text-ink-muted">
            {query || status ? "No cards match." : "No gift cards yet. They appear here once a customer buys one or you issue one."}
          </p>
        )}
        {cards && cards.cards.length > 0 && (
          <>
            <div className="hidden grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_6rem_6rem_10rem] gap-3 border-b border-line px-5 py-2 text-xs text-ink-muted md:grid">
              <span>For</span>
              <span>From</span>
              <span className="text-right">Value</span>
              <span className="text-right">Left</span>
              <span className="text-right">Status</span>
            </div>
            <ul className="divide-y divide-line">
              {cards.cards.map((card) => (
                <li key={card.id}>
                  <button
                    type="button"
                    onClick={() => setOpenId(card.id)}
                    className="grid w-full gap-1 px-5 py-3 text-left hover:bg-canvas md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_6rem_6rem_10rem] md:items-center md:gap-3"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-ink">{card.recipientName}</span>
                      <span className="block truncate text-xs text-ink-muted">
                        {card.code} · {card.recipientEmail ?? "no email"}
                      </span>
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm text-ink">{card.source === "manual" ? "Issued by the shop" : card.buyerName}</span>
                      <span className="block truncate text-xs text-ink-muted">{day(card.createdAt)}</span>
                    </span>
                    <span className="text-sm text-ink md:text-right">{formatInr(card.initialPaise)}</span>
                    <span className="text-sm font-semibold text-ink md:text-right">{formatInr(card.balancePaise)}</span>
                    <span className="md:text-right">
                      <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${GIFT_STATUS_TONE[card.status]}`}>{card.statusText}</span>
                    </span>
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

      {openId && <GiftCardDialog api={api} cardId={openId} onClose={() => setOpenId(null)} onChanged={refresh} />}
      {issuing && (
        <GiftCardIssueDialog
          api={api}
          onClose={() => setIssuing(false)}
          onIssued={(card) => {
            setIssuing(false);
            refresh();
            setOpenId(card.id);
          }}
        />
      )}
    </div>
  );
}
