import type { ProductDetailData, ShopCatalogDelivery } from "./types.ts";

/** Shown on the editor canvas when the shop can't be loaded, so the note's look can still be styled. */
export const SAMPLE_DELIVERY: ShopCatalogDelivery = {
  enabled: true,
  label: "Delivery",
  flatFeePaise: 4900,
  freeAbovePaise: 99_900,
  freeAfterCoupon: true,
};

function rupees(paise: number): string {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: paise % 100 ? 2 : 0,
      maximumFractionDigits: 2,
    }).format(paise / 100);
  } catch {
    return `₹${(paise / 100).toFixed(2)}`;
  }
}

export type DeliveryNoteLines = { title: string; detail: string | null; extra: string | null };

/**
 * What the product page says about delivery, from the shop's Delivery settings plus the section's own note.
 * Null when there is nothing to say: the shop doesn't charge for delivery and the section adds no note.
 */
export function deliveryNoteLines(delivery: ShopCatalogDelivery | null | undefined, extraNote: string | undefined): DeliveryNoteLines | null {
  const extra = extraNote?.trim() || null;
  const charging = !!delivery && delivery.enabled && delivery.flatFeePaise > 0;
  if (!charging) return extra ? { title: extra, detail: null, extra: null } : null;
  const label = delivery.label.trim() || "Delivery";
  const title = `${label}: ${rupees(delivery.flatFeePaise)} per order`;
  const detail = delivery.freeAbovePaise
    ? `Free on orders of ${rupees(delivery.freeAbovePaise)} or more${delivery.freeAfterCoupon ? " (after coupon discounts)" : ""}.`
    : null;
  return { title, detail, extra };
}

/** The delivery note on a product detail page. Each design styles it through `is-<design>`. */
export default function ProductDeliveryNote({
  delivery,
  design,
  note,
}: {
  delivery: ShopCatalogDelivery | null | undefined;
  design: NonNullable<ProductDetailData["design"]>;
  note?: string;
}) {
  const lines = deliveryNoteLines(delivery, note);
  if (!lines) return null;
  return (
    <aside className={`wb-product-delivery is-${design}`} aria-label="Delivery">
      <span className="wb-product-delivery-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M3 6h11v9H3z M14 9h4l3 3v3h-7z" />
          <circle cx="7" cy="17" r="1.8" />
          <circle cx="17" cy="17" r="1.8" />
        </svg>
      </span>
      <div className="wb-product-delivery-body">
        <p className="wb-product-delivery-title">{lines.title}</p>
        {lines.detail ? <p className="wb-product-delivery-text">{lines.detail}</p> : null}
        {lines.extra ? <p className="wb-product-delivery-text">{lines.extra}</p> : null}
      </div>
    </aside>
  );
}

export const PRODUCT_DELIVERY_CSS = `
.wb-product-delivery {
  display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 10px; align-items: start; margin: 0;
  padding: 12px 14px; border: 1px solid color-mix(in srgb, var(--wb-text) 12%, transparent);
  border-radius: 12px; background: color-mix(in srgb, var(--wb-text) 3%, var(--wb-bg)); color: var(--wb-muted);
}
.wb-product-delivery-icon {
  display: inline-flex; align-items: center; justify-content: center; width: 30px; height: 30px;
  border-radius: 999px; background: color-mix(in srgb, var(--wb-text) 8%, var(--wb-bg)); color: var(--wb-text);
}
.wb-product-delivery-icon svg {
  width: 17px; height: 17px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linejoin: round;
}
.wb-product-delivery-body { display: grid; gap: 2px; min-width: 0; }
.wb-product-delivery-title { margin: 0; font-size: 0.9rem; font-weight: 650; line-height: 1.4; color: var(--wb-text); }
.wb-product-delivery-text { margin: 0; font-size: 0.84rem; line-height: 1.5; }

/* Thumbnail rail: a slim strip inside the sticky purchase card. */
.wb-product-delivery.is-gallery-focus {
  padding: 10px 12px; border-style: dashed; background: transparent;
}
/* Centered showcase: sits beside the coupons in the purchase panel. */
.wb-product-delivery.is-editorial { align-items: center; }
/* Quick view card: one compact line. */
.wb-product-delivery.is-compact {
  align-items: center; gap: 8px; padding: 8px 10px; border-radius: 10px;
}
.wb-product-delivery.is-compact .wb-product-delivery-icon { width: 24px; height: 24px; }
.wb-product-delivery.is-compact .wb-product-delivery-icon svg { width: 14px; height: 14px; }
.wb-product-delivery.is-compact .wb-product-delivery-title { font-size: 0.84rem; }
.wb-product-delivery.is-compact .wb-product-delivery-text { font-size: 0.78rem; }
`;
