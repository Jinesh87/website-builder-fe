import { useEffect, useState } from "react";
import { errorMessage } from "../../api/http.ts";
import { rupees, type GuestExtra, type LineInput, type RoomsApi, type StayInput } from "../../api/rooms.ts";
import { EXTRA_UNIT_LABEL, type StayQuote } from "../../api/rooms-pricing.ts";

const inputClass = "h-9 rounded-lg border border-line bg-surface px-3 text-sm text-ink";

/** The server's price for the stay (date prices, extras, best offer, tax), fetched a moment after choices settle. */
export function useDeskQuote(api: RoomsApi, stay: StayInput, lines: LineInput[], extraIds: string[], code: string, exceptBookingId?: string, enabled = true) {
  const [quote, setQuote] = useState<StayQuote | null>(null);
  const [error, setError] = useState<string | null>(null);
  const key = JSON.stringify([stay, lines, extraIds, code, exceptBookingId, enabled]);

  useEffect(() => {
    const picked = lines.filter((line) => line.rooms > 0);
    if (!enabled || !picked.length || !stay.checkIn || stay.checkOut <= stay.checkIn) {
      setQuote(null);
      return;
    }
    let cancelled = false;
    const timer = setTimeout(() => {
      api
        .quote({ ...stay, lines: picked, extraIds, code: code.trim() || null, ...(exceptBookingId ? { exceptBookingId } : {}) })
        .then((next) => {
          if (cancelled) return;
          setQuote(next);
          setError(null);
        })
        .catch((err: unknown) => !cancelled && setError(errorMessage(err)));
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // The key holds every input; the arrays themselves change identity on each render.
  }, [api, key]);

  return { quote, error };
}

/** Optional extras to tick, and an offer code. */
export function PriceChoiceFields({
  extras,
  extraIds,
  onExtras,
  code,
  onCode,
  codeMessage,
}: {
  extras: GuestExtra[];
  extraIds: string[];
  onExtras: (ids: string[]) => void;
  code: string;
  onCode: (code: string) => void;
  codeMessage: string | null;
}) {
  const optional = extras.filter((extra) => extra.optional);
  return (
    <div className="grid gap-3 sm:grid-cols-[1fr_220px]">
      <div>
        <p className="text-sm font-medium text-ink">Extras</p>
        {optional.length === 0 ? (
          <p className="text-xs text-ink-muted">No optional extras. Add them under Prices &amp; offers.</p>
        ) : (
          <div className="mt-1 space-y-1">
            {optional.map((extra) => (
              <label key={extra.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={extraIds.includes(extra.id)}
                  onChange={(event) => onExtras(event.target.checked ? [...extraIds, extra.id] : extraIds.filter((id) => id !== extra.id))}
                />
                {extra.name} · {rupees(extra.pricePaise)} {EXTRA_UNIT_LABEL[extra.per]}
              </label>
            ))}
          </div>
        )}
      </div>
      <label className="flex flex-col gap-1 text-sm font-medium text-ink">
        Offer code
        <input className={`${inputClass} uppercase`} value={code} onChange={(event) => onCode(event.target.value)} placeholder="Optional" maxLength={30} />
        {codeMessage && <span className="text-xs font-normal text-amber-700">{codeMessage}</span>}
      </label>
    </div>
  );
}

/** Rooms, extras, offer, tax and total, as the booking will be charged. */
export function QuoteSummary({ quote, error }: { quote: StayQuote | null; error: string | null }) {
  if (error) return <p className="text-sm text-danger">{error}</p>;
  if (!quote) return null;
  const row = (label: string, value: string, tone = "") => (
    <div className={`flex justify-between gap-3 ${tone}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
  return (
    <div className="space-y-0.5 rounded-lg bg-surface-muted px-3 py-2 text-sm">
      {row(`Rooms, ${quote.nights} ${quote.nights === 1 ? "night" : "nights"}`, rupees(quote.roomsPaise))}
      {quote.extras.map((extra) => row(`${extra.name}${extra.units > 1 ? ` × ${extra.units}` : ""}`, rupees(extra.amountPaise), "text-ink-body"))}
      {quote.discountPaise > 0 && row(`Offer: ${quote.promotion?.name ?? ""}`, `− ${rupees(quote.discountPaise)}`, "text-emerald-700")}
      {quote.taxPaise > 0 && row(`Tax ${quote.taxBps / 100}%`, rupees(quote.taxPaise), "text-ink-muted")}
      <div className="flex justify-between border-t border-line pt-1 font-semibold">
        <span>Total</span>
        <span>{rupees(quote.totalPaise)}</span>
      </div>
    </div>
  );
}
