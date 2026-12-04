import type { ShopOffer } from "../../../api/shop-whatsapp.ts";
import { formatWhen } from "../shop-format.ts";

const COLUMNS: { key: keyof ShopOffer["counts"]; label: string; className: string }[] = [
  { key: "queued", label: "Sending", className: "text-ink-muted" },
  { key: "sent", label: "Sent", className: "text-ink-body" },
  { key: "delivered", label: "Delivered", className: "text-ink-body" },
  { key: "read", label: "Read", className: "text-emerald-600" },
  { key: "failed", label: "Failed", className: "text-danger" },
];

/** Offers sent so far, with how many reached shoppers. */
export default function ShopOfferHistory({ offers }: { offers: ShopOffer[] }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-6 shadow-xs">
      <h3 className="text-sm font-semibold text-ink">Sent offers</h3>
      {!offers.length ? (
        <p className="mt-2 text-xs text-ink-muted">Offers you send show here with their delivery.</p>
      ) : (
        <ul className="mt-3 divide-y divide-line">
          {offers.map((offer) => (
            <li key={offer.id} className="py-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-sm font-medium text-ink">
                  {offer.products.map((product) => product.name).join(", ")}
                  {offer.products.length === 1 && <span className="font-normal text-ink-muted"> · {offer.products[0]!.priceText}</span>}
                </span>
                <span className="text-xs text-ink-muted">{formatWhen(offer.createdAt)}</span>
              </div>
              {offer.templateLabel && <p className="text-[11px] text-ink-muted">{offer.templateLabel}</p>}
              <p className="mt-0.5 text-xs text-ink-body">{offer.offerText}</p>
              <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px]">
                <span className="text-ink-muted">{offer.recipients} shoppers</span>
                {COLUMNS.filter((column) => offer.counts[column.key] > 0).map((column) => (
                  <span key={column.key} className={column.className}>
                    {column.label} {offer.counts[column.key]}
                  </span>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
