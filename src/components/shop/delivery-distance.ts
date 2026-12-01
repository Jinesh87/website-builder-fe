import type { ShopDistancePricing } from "../../api/shop-delivery.ts";
import { paiseOf } from "./delivery-zones.ts";

/**
 * Distance delivery in the Delivery tab: the form's text boxes, and the same distance maths as the backend
 * (shop-delivery-distance.ts) for the "check a PIN code" preview.
 */

export type BandDraft = { key: string; uptoKm: string; fee: string };

export type DistanceDraft = {
  originLat: number | null;
  originLng: number | null;
  locationMethod: "pincode" | "pin";
  kind: "bands" | "perKm";
  bands: BandDraft[];
  baseKm: string;
  baseFee: string;
  perKmFee: string;
  maxKm: string;
  roadFactor: string;
};

let nextKey = 0;
export const newBandKey = () => `band-${++nextKey}`;

const rupees = (paise: number) => String(paise / 100);

/** Starting bands for a shop that hasn't priced by distance yet. */
export const STARTER_BANDS: { uptoKm: number; feePaise: number }[] = [
  { uptoKm: 3, feePaise: 2000 },
  { uptoKm: 6, feePaise: 4000 },
  { uptoKm: 10, feePaise: 7000 },
];

export function distanceDraftOf(settings: {
  originLat: number | null;
  originLng: number | null;
  locationMethod: "pincode" | "pin";
  roadFactor: number;
  maxDistanceKm: number | null;
  distancePricing: ShopDistancePricing | null;
}): DistanceDraft {
  const pricing = settings.distancePricing;
  const bands = pricing?.kind === "bands" ? pricing.bands : STARTER_BANDS;
  return {
    originLat: settings.originLat,
    originLng: settings.originLng,
    locationMethod: settings.locationMethod,
    kind: pricing?.kind ?? "bands",
    bands: bands.map((band) => ({ key: newBandKey(), uptoKm: String(band.uptoKm), fee: rupees(band.feePaise) })),
    baseKm: pricing?.kind === "perKm" ? String(pricing.baseKm) : "2",
    baseFee: pricing?.kind === "perKm" ? rupees(pricing.basePaise) : "20",
    perKmFee: pricing?.kind === "perKm" ? rupees(pricing.perKmPaise) : "8",
    maxKm: settings.maxDistanceKm == null ? "" : String(settings.maxDistanceKm),
    roadFactor: String(settings.roadFactor),
  };
}

function kmOf(text: string): number | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  const value = Number(trimmed);
  return Number.isFinite(value) && value >= 0 ? value : Number.NaN;
}

export type DistanceInput = {
  originLat: number | null;
  originLng: number | null;
  locationMethod: "pincode" | "pin";
  roadFactor: number;
  maxDistanceKm: number | null;
  distancePricing: ShopDistancePricing;
};

/** The distance settings to save, or the first problem in plain words. */
export function distanceInputOf(draft: DistanceDraft): DistanceInput | string {
  if (draft.originLat == null || draft.originLng == null) return "Set the shop's location: find its PIN code or tap the map where it is.";
  let pricing: ShopDistancePricing;
  if (draft.kind === "bands") {
    const bands: { uptoKm: number; feePaise: number }[] = [];
    for (const [index, band] of draft.bands.entries()) {
      const upto = kmOf(band.uptoKm);
      const fee = paiseOf(band.fee) ?? 0;
      if (upto == null || Number.isNaN(upto) || upto <= 0) return `Band ${index + 1}: enter the km it goes up to.`;
      if (Number.isNaN(fee)) return `Band ${index + 1}: enter the charge in rupees (0 for free).`;
      bands.push({ uptoKm: upto, feePaise: fee });
    }
    if (bands.length === 0) return "Add at least one distance band.";
    bands.sort((a, b) => a.uptoKm - b.uptoKm);
    if (new Set(bands.map((band) => band.uptoKm)).size !== bands.length) return "Two bands end at the same km.";
    pricing = { kind: "bands", bands };
  } else {
    const baseKm = kmOf(draft.baseKm) ?? 0;
    const basePaise = paiseOf(draft.baseFee) ?? 0;
    const perKmPaise = paiseOf(draft.perKmFee) ?? 0;
    if (Number.isNaN(baseKm)) return "Enter the km the base charge covers.";
    if (Number.isNaN(basePaise) || Number.isNaN(perKmPaise)) return "Enter the base charge and the charge per km in rupees.";
    pricing = { kind: "perKm", baseKm, basePaise, perKmPaise };
  }
  const maxKm = kmOf(draft.maxKm);
  if (maxKm != null && (Number.isNaN(maxKm) || maxKm <= 0)) return "The maximum distance must be more than 0 km, or left empty.";
  const factor = Number(draft.roadFactor);
  if (!Number.isFinite(factor) || factor < 1 || factor > 3) return "The road factor must be a number from 1 to 3.";
  return {
    originLat: draft.originLat,
    originLng: draft.originLng,
    locationMethod: draft.locationMethod,
    roadFactor: factor,
    maxDistanceKm: maxKm,
    distancePricing: pricing,
  };
}

type Point = { lat: number; lng: number };

/** Estimated road distance in km, to one decimal (same as the backend). */
export function roadKm(a: Point, b: Point, roadFactor: number): number {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  const straight = 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
  const factor = Number.isFinite(roadFactor) && roadFactor >= 1 ? roadFactor : 1.3;
  return Math.round(straight * factor * 10) / 10;
}

/** The charge for a road distance, or null when the shop doesn't deliver that far. */
export function distanceFeePaise(input: DistanceInput, km: number): number | null {
  if (input.maxDistanceKm != null && km > input.maxDistanceKm) return null;
  const pricing = input.distancePricing;
  if (pricing.kind === "bands") {
    const band = [...pricing.bands].sort((a, b) => a.uptoKm - b.uptoKm).find((entry) => km <= entry.uptoKm);
    return band ? band.feePaise : null;
  }
  const extraKm = Math.max(0, Math.ceil(km - pricing.baseKm - 1e-9));
  return pricing.basePaise + extraKm * pricing.perKmPaise;
}
