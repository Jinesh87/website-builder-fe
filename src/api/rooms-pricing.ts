import { request } from "./http.ts";

/** Room numbers, the room chart, date prices, offers and extra charges of one website's Room booking app. */

export type RoomNumber = { id: string; number: string };
export type AssignedRoom = { roomId: string | null; roomTypeId: string; number: string };
export type RoomChoices = {
  types: { roomTypeId: string; roomName: string; needed: number; rooms: { id: string; number: string; free: boolean; current: boolean }[] }[];
};
export type RoomChart = {
  from: string;
  days: string[];
  types: { id: string; name: string; active: boolean; rooms: RoomNumber[] }[];
  stays: { roomId: string; bookingId: string; reference: string; guestName: string; status: string; checkIn: string; checkOut: string }[];
  blocks: { roomId: string; blockId: string; from: string; to: string; reason: string | null }[];
  unassigned: { bookingId: string; reference: string; guestName: string; checkIn: string; checkOut: string; missing: number }[];
};

export type ExtraUnit = "BOOKING" | "NIGHT" | "ROOM_NIGHT" | "GUEST_NIGHT" | "CHILD_NIGHT";
export const EXTRA_UNIT_LABEL: Record<ExtraUnit, string> = {
  BOOKING: "per booking",
  NIGHT: "per night",
  ROOM_NIGHT: "per room per night",
  GUEST_NIGHT: "per guest per night",
  CHILD_NIGHT: "per child per night",
};

/** `to` is the last night (inclusive). weekdays: 0 = Sunday; empty = every day. */
export type RoomRate = { id: string; name: string; roomTypeIds: string[]; from: string; to: string; weekdays: number[]; singlePaise: number; doublePaise: number; active: boolean };
export type RoomRateInput = Omit<RoomRate, "id">;
/** PERCENT: value in basis points (1000 = 10%). FLAT: paise off. */
export type RoomOfferRule = {
  id: string;
  name: string;
  code: string | null;
  kind: "PERCENT" | "FLAT";
  value: number;
  minNights: number;
  roomTypeIds: string[];
  stayFrom: string | null;
  stayTo: string | null;
  maxUses: number | null;
  active: boolean;
  used: number;
};
export type RoomOfferInput = Omit<RoomOfferRule, "id" | "used">;
export type RoomExtra = { id: string; name: string; description: string | null; pricePaise: number; per: ExtraUnit; optional: boolean; active: boolean; sortOrder: number };
export type RoomExtraInput = Omit<RoomExtra, "id" | "sortOrder">;
export type RoomPricing = { rates: RoomRate[]; promotions: RoomOfferRule[]; extras: RoomExtra[] };

export type NightRate = { ratePaise: number; nights: number };
export type StayQuote = {
  nights: number;
  lines: { roomTypeId: string; occupancy: "SINGLE" | "DOUBLE"; rooms: number; roomName: string; ratePaise: number; amountPaise: number; nightRates: NightRate[] }[];
  extras: { extraId: string; name: string; per: ExtraUnit; pricePaise: number; units: number; amountPaise: number; optional: boolean }[];
  roomsPaise: number;
  extrasPaise: number;
  promotion: { id: string; name: string; code: string | null } | null;
  discountPaise: number;
  taxBps: number;
  taxPaise: number;
  totalPaise: number;
  codeMessage: string | null;
};
export type QuoteInput = {
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  lines: { roomTypeId: string; occupancy: "SINGLE" | "DOUBLE"; rooms: number }[];
  extraIds?: string[];
  code?: string | null;
  exceptBookingId?: string;
};

export function roomsPricingApi<Booking>(base: string) {
  return {
    booking: (bookingId: string) => request<{ booking: Booking }>(`${base}/bookings/${bookingId}`).then((data) => data.booking),
    roomChoices: (bookingId: string) => request<RoomChoices>(`${base}/bookings/${bookingId}/rooms`),
    setRooms: (bookingId: string, roomIds: string[]) =>
      request<{ booking: Booking }>(`${base}/bookings/${bookingId}/rooms`, { method: "PUT", body: { roomIds } }).then((data) => data.booking),
    autoRooms: (bookingId: string) => request<{ booking: Booking }>(`${base}/bookings/${bookingId}/rooms/auto`, { method: "POST" }).then((data) => data.booking),
    roomChart: (from: string, days: number) => request<RoomChart>(`${base}/room-chart?from=${from}&days=${days}`),
    pricing: () => request<RoomPricing>(`${base}/pricing`),
    quote: (input: QuoteInput) => request<{ quote: StayQuote }>(`${base}/quote`, { method: "POST", body: input }).then((data) => data.quote),
    saveRate: (id: string | null, input: RoomRateInput) => request<RoomPricing>(id ? `${base}/rates/${id}` : `${base}/rates`, { method: id ? "PUT" : "POST", body: input }),
    removeRate: (id: string) => request<RoomPricing>(`${base}/rates/${id}`, { method: "DELETE" }),
    saveOffer: (id: string | null, input: RoomOfferInput) => request<RoomPricing>(id ? `${base}/offers/${id}` : `${base}/offers`, { method: id ? "PUT" : "POST", body: input }),
    removeOffer: (id: string) => request<RoomPricing>(`${base}/offers/${id}`, { method: "DELETE" }),
    saveExtra: (id: string | null, input: RoomExtraInput) => request<RoomPricing>(id ? `${base}/extras/${id}` : `${base}/extras`, { method: id ? "PUT" : "POST", body: input }),
    removeExtra: (id: string) => request<RoomPricing>(`${base}/extras/${id}`, { method: "DELETE" }),
  };
}
