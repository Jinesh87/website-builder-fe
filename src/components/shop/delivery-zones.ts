import type { ShopDeliveryZone } from "../../api/shop-delivery.ts";

/** India's states and union territories, for the zone state picker. */
export const INDIA_STATES = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
] as const;

/** A zone as typed in the Delivery tab: PIN codes in one box, rupees as text. */
export type ZoneDraft = {
  key: string;
  name: string;
  /** Comma or space separated: "682001" is one PIN, "682*" (or "682") every PIN starting 682. */
  pins: string;
  states: string[];
  fee: string;
  freeAbove: string;
  active: boolean;
};

let nextKey = 0;
export const newZoneKey = () => `zone-${++nextKey}`;

function rupeesText(paise: number | null): string {
  return paise == null ? "" : String(paise / 100);
}

export function zoneDraftOf(zone: ShopDeliveryZone): ZoneDraft {
  return {
    key: newZoneKey(),
    name: zone.name,
    pins: [...zone.pincodes, ...zone.pincodePrefixes.map((prefix) => `${prefix}*`)].join(", "),
    states: zone.states,
    fee: rupeesText(zone.feePaise),
    freeAbove: rupeesText(zone.freeAbovePaise),
    active: zone.active,
  };
}

export function emptyZoneDraft(): ZoneDraft {
  return { key: newZoneKey(), name: "", pins: "", states: [], fee: "", freeAbove: "", active: true };
}

/** Splits the PIN box into exact PIN codes and PIN beginnings, or says which entry is wrong. */
export function parsePins(text: string): { pincodes: string[]; pincodePrefixes: string[] } | string {
  const pincodes: string[] = [];
  const pincodePrefixes: string[] = [];
  for (const entry of text.split(/[\s,;]+/).filter(Boolean)) {
    const digits = entry.replace(/\*$/, "");
    if (!/^\d+$/.test(digits) || digits.length > 6) return `"${entry}" isn't a PIN code. Use 6 digits, or the first digits followed by *.`;
    if (digits.length === 6 && !entry.endsWith("*")) {
      if (!pincodes.includes(digits)) pincodes.push(digits);
    } else {
      const prefix = digits.slice(0, 5);
      if (!pincodePrefixes.includes(prefix)) pincodePrefixes.push(prefix);
    }
  }
  return { pincodes, pincodePrefixes };
}

/** Rupees typed in a box → paise. Empty = null; anything that isn't a positive amount = NaN. */
export function paiseOf(text: string): number | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  const value = Number(trimmed);
  return Number.isFinite(value) && value >= 0 ? Math.round(value * 100) : Number.NaN;
}

/** The zones to save, or the first problem in plain words. */
export function zonesOf(drafts: ZoneDraft[]): ShopDeliveryZone[] | string {
  const zones: ShopDeliveryZone[] = [];
  for (const [index, draft] of drafts.entries()) {
    const name = draft.name.trim();
    const which = name ? `Zone "${name}"` : `Zone ${index + 1}`;
    if (!name) return `${which} needs a name.`;
    const pins = parsePins(draft.pins);
    if (typeof pins === "string") return `${which}: ${pins}`;
    if (pins.pincodes.length + pins.pincodePrefixes.length + draft.states.length === 0) {
      return `${which} needs at least one PIN code or state.`;
    }
    const fee = paiseOf(draft.fee) ?? 0;
    if (Number.isNaN(fee)) return `${which}: enter the delivery charge in rupees (0 for free).`;
    const freeAbove = paiseOf(draft.freeAbove);
    if (freeAbove !== null && (Number.isNaN(freeAbove) || freeAbove <= 0)) {
      return `${which}: the free delivery amount must be more than ₹0, or left empty.`;
    }
    zones.push({ name, ...pins, states: draft.states, feePaise: fee, freeAbovePaise: freeAbove, active: draft.active });
  }
  return zones;
}
