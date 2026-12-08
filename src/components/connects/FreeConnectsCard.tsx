import { Gift } from "lucide-react";
import { formatConnects, type FreeConnects } from "../../api/wallet.ts";

const dateFormat: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };

/** Connects page: free connects from the platform, how much is left and when each expires. */
export default function FreeConnectsCard({ items }: { items: FreeConnects[] }) {
  if (items.length === 0) return null;
  return (
    <section className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 px-6 py-5 shadow-xs">
      <div className="flex items-start gap-3">
        <Gift className="mt-0.5 size-5 shrink-0 text-emerald-600" aria-hidden />
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold text-ink">Free connects</h2>
          <p className="mt-0.5 text-sm text-ink-body">
            Included in your balance and used before the connects you bought. Anything left is removed after the expiry date.
          </p>
          <ul className="mt-3 divide-y divide-line">
            {items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2 text-sm">
                <span className="text-ink">
                  <span className="font-semibold">{formatConnects(item.remaining)}</span> left
                  {item.remaining !== item.connects && <span className="text-ink-muted"> of {formatConnects(item.connects)}</span>}
                  {item.note && <span className="text-ink-muted"> · {item.note}</span>}
                </span>
                <span className="text-ink-muted">Expires {new Date(item.expiresAt).toLocaleDateString("en-IN", dateFormat)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
