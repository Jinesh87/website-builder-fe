import { request } from "./http.ts";

/** A delivery zone: addresses in these PIN codes or states pay this charge. */
export type ShopDeliveryZone = {
  name: string;
  /** Exact 6-digit PIN codes. */
  pincodes: string[];
  /** PIN code beginnings, 1–5 digits. */
  pincodePrefixes: string[];
  states: string[];
  /** GST included. 0 = free delivery in this zone. */
  feePaise: number;
  /** Null = the shop's free-delivery amount. */
  freeAbovePaise: number | null;
  active: boolean;
};

/** Distance prices: km bands, or a base charge plus a charge for every started km after it. */
export type ShopDistancePricing =
  | { kind: "bands"; bands: { uptoKm: number; feePaise: number }[] }
  | { kind: "perKm"; baseKm: number; basePaise: number; perKmPaise: number };

/** How the shop charges for delivering online orders. */
export type ShopDeliverySettings = {
  enabled: boolean;
  /** flat: the same charge everywhere. zones: by PIN code or state. distance: by distance from the shop. */
  mode: "flat" | "zones" | "distance";
  /** Distance: where orders leave from. */
  originLat: number | null;
  originLng: number | null;
  /** Distance: pincode = the PIN code's centre; pin = the pin the shopper sets on a map. */
  locationMethod: "pincode" | "pin";
  /** Distance: straight line × this = road distance. */
  roadFactor: number;
  /** Distance: no delivery beyond this many km. */
  maxDistanceKm: number | null;
  distancePricing: ShopDistancePricing | null;
  label: string;
  /** Flat: charge per order, GST included. Zones: the charge outside every zone. */
  flatFeePaise: number;
  /** Free from this goods total (after any coupon). */
  freeAbovePaise: number | null;
  /** True: free delivery is checked after any coupon. False: before it. */
  freeAfterCoupon: boolean;
  /** Null = the shop's default GST percent. */
  gstPercent: number | null;
  /** Zones mode: true = addresses outside every zone pay flatFeePaise; false = they can't check out. */
  deliverOutsideZones: boolean;
  zones: ShopDeliveryZone[];
  shopGstPercent: number;
};

export type ShopDeliveryInput = Omit<ShopDeliverySettings, "shopGstPercent">;

const path = (websiteId: string) => `/websites/${websiteId}/shop/delivery`;

export const shopDeliveryApi = {
  get: (websiteId: string) =>
    request<{ delivery: ShopDeliverySettings }>(path(websiteId)).then((data) => data.delivery),

  /** Where a PIN code is (public lookup the storefront also uses); null when it isn't known. */
  locatePincode: (websiteId: string, pincode: string) =>
    request<{ location: { pincode: string; lat: number; lng: number; district: string; state: string } | null }>(
      `/shop/${websiteId}/auth/delivery/pincode/${encodeURIComponent(pincode)}`,
    ).then((data) => data.location),

  update: (websiteId: string, input: ShopDeliveryInput) =>
    request<{ delivery: ShopDeliverySettings }>(path(websiteId), { method: "PUT", body: input }).then(
      (data) => data.delivery,
    ),
};
