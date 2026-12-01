import type { ShopDeliveryInput } from "../../api/shop-delivery.ts";
import { formatPaise } from "../../api/wallet.ts";

/** One sentence describing what shoppers will pay, shown beside the Save button in the Delivery tab. */

function freePart(input: ShopDeliveryInput): string | null {
  if (!input.freeAbovePaise) return null;
  return `free from ${formatPaise(input.freeAbovePaise)} ${input.freeAfterCoupon ? "after" : "before"} any coupon discount`;
}

export function deliverySummary(input: ShopDeliveryInput): string {
  if (!input.enabled) return "Delivery is free on every online order.";
  if (input.mode === "distance") {
    const pricing = input.distancePricing;
    const priced =
      pricing?.kind === "perKm"
        ? `${formatPaise(pricing.basePaise)} for the first ${pricing.baseKm} km, then ${formatPaise(pricing.perKmPaise)} per km`
        : `${pricing?.bands.length ?? 0} distance band${pricing?.bands.length === 1 ? "" : "s"}`;
    return (
      [
        `Shoppers pay by road distance from the shop (${priced})`,
        input.locationMethod === "pin" ? "located by the pin they drop on a map" : "located by their PIN code",
        input.maxDistanceKm ? `no delivery beyond ${input.maxDistanceKm} km` : null,
        freePart(input),
      ]
        .filter(Boolean)
        .join(", ") + "."
    );
  }
  if (input.mode === "zones") {
    const active = input.zones.filter((zone) => zone.active);
    const parts = [
      `Shoppers pay the charge of the zone their address is in (${active.length} zone${active.length === 1 ? "" : "s"} switched on)`,
      input.deliverOutsideZones
        ? `${input.flatFeePaise > 0 ? formatPaise(input.flatFeePaise) : "nothing"} outside the zones`
        : "addresses outside the zones can't place an order",
      freePart(input),
    ].filter(Boolean);
    return parts.join(", ") + ".";
  }
  return [`Shoppers pay ${formatPaise(input.flatFeePaise)} for delivery on every online order`, freePart(input)]
    .filter(Boolean)
    .join(", ") + ".";
}
