import { request, requestBlob } from "./http.ts";
import { roomsPricingApi, type AssignedRoom, type ExtraUnit, type NightRate, type RoomNumber } from "./rooms-pricing.ts";

export type RoomKind = "AC" | "NON_AC";
export type Occupancy = "SINGLE" | "DOUBLE";
export type RoomBookingStatus = "PAYMENT_PENDING" | "CONFIRMED" | "CHECKED_IN" | "CHECKED_OUT" | "CANCELLED" | "EXPIRED";
/** Bookings that hold their rooms and money: confirmed, guest in, guest gone. */
export const isStaying = (status: RoomBookingStatus) => status === "CONFIRMED" || status === "CHECKED_IN" || status === "CHECKED_OUT";
/** What guests pay when they book: everything, an advance only, or their pick. */
export type PaymentMode = "FULL" | "ADVANCE" | "CHOICE";
export type PayPlan = "FULL" | "ADVANCE";
export type RoomPaymentMethod = "ONLINE" | "CASH" | "UPI" | "CARD" | "OTHER";
export type HotelPaymentMethod = Exclude<RoomPaymentMethod, "ONLINE">;

export type RoomType = {
  id: string;
  name: string;
  kind: RoomKind;
  description: string | null;
  facilities: string[];
  /** Photo URLs; the first is the cover. */
  images: string[];
  roomCount: number;
  rooms: RoomNumber[];
  singlePaise: number;
  doublePaise: number;
  maxChildren: number;
  active: boolean;
  sortOrder: number;
};

/** Rooms keep their id when renamed; new numbers have none. */
export type RoomTypeInput = Omit<RoomType, "id" | "sortOrder" | "roomCount" | "rooms"> & { rooms: { id?: string; number: string }[]; sortOrder?: number };

export type RoomSettings = {
  /** Basis points: 1200 = 12%. */
  taxBps: number;
  checkInTime: string;
  checkOutTime: string;
  maxNights: number;
  advanceDays: number;
  policy: string | null;
  notifyEmail: string | null;
  paymentMode: PaymentMode;
  /** Advance share in basis points: 3000 = 30%. */
  advanceBps: number;
  /** Set on Settings → WhatsApp, not with the rest. */
  whatsappEnabled: boolean;
};

export type RoomPayment = {
  id: string;
  kind: "FULL" | "ADVANCE" | "BALANCE";
  method: RoomPaymentMethod;
  amountPaise: number;
  razorpayPaymentId: string | null;
  note: string | null;
  recordedBy: string | null;
  paidAt: string;
};

export type RoomRefund = {
  id: string;
  method: "ONLINE" | "HOTEL";
  amountPaise: number;
  status: "PENDING" | "PROCESSED" | "FAILED";
  razorpayRefundId: string | null;
  note: string | null;
  recordedBy: string | null;
  createdAt: string;
  processedAt: string | null;
};

export type RoomBookingLine = { roomTypeId: string; roomName: string; occupancy: Occupancy; rooms: number; ratePaise: number; amountPaise: number; nightRates: NightRate[] };
export type RoomBookingExtra = { extraId: string | null; name: string; per: ExtraUnit; pricePaise: number; units: number; amountPaise: number };

export type RoomBooking = {
  id: string;
  reference: string;
  status: RoomBookingStatus;
  source: "WEBSITE" | "DESK";
  checkIn: string;
  checkOut: string;
  /** The booked check-out when the guest left early. */
  originalCheckOut: string | null;
  nights: number;
  adults: number;
  children: number;
  guestName: string;
  guestPhone: string;
  guestEmail: string;
  guestAddress: string | null;
  requests: string | null;
  lines: RoomBookingLine[];
  assignedRooms: AssignedRoom[];
  /** Booked rooms still without a room number. */
  roomsToAssign: number;
  roomsPaise: number;
  extras: RoomBookingExtra[];
  extrasPaise: number;
  discountPaise: number;
  promotionName: string | null;
  promotionCode: string | null;
  taxBps: number;
  taxPaise: number;
  totalPaise: number;
  payPlan: PayPlan;
  payNowPaise: number;
  paidPaise: number;
  balancePaise: number;
  payments: RoomPayment[];
  refunds: RoomRefund[];
  netPaidPaise: number;
  extraPaidPaise: number;
  refundState: "PENDING" | "DONE" | "FAILED" | null;
  checkedInAt: string | null;
  checkedOutAt: string | null;
  /** The guest's pay-balance page while money is due. */
  payLink: string | null;
  /** The guest's receipt PDF link; null until the booking is confirmed. */
  receiptLink: string | null;
  razorpayPaymentId: string | null;
  paidAt: string | null;
  cancelledAt: string | null;
  cancelReason: string | null;
  refundPaise: number | null;
  staffNote: string | null;
  /** The guest agreed to updates on WhatsApp, and the updates sent so far. */
  whatsappUpdates: boolean;
  whatsappMessages: { id: string; kind: string; status: "SENT" | "DELIVERED" | "READ" | "FAILED"; error: string | null; sentAt: string }[];
  createdAt: string;
};

export type RoomsOverview = { rooms: RoomType[]; settings: RoomSettings; paymentsReady: boolean };
export type TodayView = "ARRIVALS" | "DEPARTURES" | "IN_HOUSE";
export type BookingFilter = { today?: TodayView; search?: string; roomTypeId?: string; roomId?: string; status?: RoomBookingStatus | "ACTIVE" | "BALANCE_DUE" | "REFUND_PENDING"; from?: string; to?: string; page?: number };
export type BookingPage = { bookings: RoomBooking[]; total: number; page: number; pageSize: number };

export type TodayCounts = { date: string; arrivals: number; departures: number; inHouse: number };
/** Optional extras ticked and an offer code typed. */
export type PriceChoices = { extraIds?: string[]; code?: string | null };
export type LineInput = { roomTypeId: string; occupancy: Occupancy; rooms: number };
export type StayInput = { checkIn: string; checkOut: string; adults: number; children: number };
export type DeskGuest = { name: string; phone: string; email?: string | null; address?: string | null; requests?: string | null; whatsappUpdates?: boolean };
export type DeskPayment =
  | { mode: "DESK"; amountPaise: number; method: HotelPaymentMethod; note?: string | null }
  | { mode: "LINK"; plan: PayPlan }
  | { mode: "LATER" };
export type DeskRoom = {
  id: string;
  name: string;
  kind: RoomKind;
  images: string[];
  singlePaise: number;
  doublePaise: number;
  maxChildren: number;
  roomCount: number;
  free: number;
  /** One room for the whole stay, date prices included. */
  stayPaise: { SINGLE: number; DOUBLE: number } | null;
};
export type GuestExtra = { id: string; name: string; description: string | null; pricePaise: number; per: ExtraUnit; optional: boolean };
export type DeskAvailability = { checkIn: string; checkOut: string; nights: number; taxBps: number; advanceBps: number; rooms: DeskRoom[]; extras: GuestExtra[]; whatsapp: boolean };

export type CalendarNight = { booked: number; held: number; blocked: number; free: number };
export type RoomCalendar = {
  from: string;
  days: string[];
  types: { id: string; name: string; kind: RoomKind; roomCount: number; active: boolean; nights: CalendarNight[] }[];
};
/** from and to are the first and last blocked nights. */
export type RoomBlock = { id: string; roomTypeId: string; roomName: string; from: string; to: string; rooms: number; numbers: string[]; reason: string | null; createdAt: string };
/** roomIds blocks those rooms by number; otherwise `rooms` is a count. */
export type RoomBlockInput = { roomTypeId: string; from: string; to: string; rooms?: number; roomIds?: string[]; reason?: string | null };
export type NightDetail = {
  date: string;
  bookings: { id: string; reference: string; status: RoomBookingStatus; guestName: string; checkIn: string; checkOut: string; roomTypeId: string; roomName: string; rooms: number; held: boolean }[];
  blocks: RoomBlock[];
};

/** Room booking app of one website: /api/websites/:id/rooms. */
export function roomsApi(websiteId: string) {
  const base = `/websites/${websiteId}/rooms`;
  return {
    overview: () => request<RoomsOverview>(base),
    createType: (input: RoomTypeInput) => request<{ rooms: RoomType[] }>(`${base}/types`, { method: "POST", body: input }).then((data) => data.rooms),
    updateType: (id: string, input: RoomTypeInput) => request<{ rooms: RoomType[] }>(`${base}/types/${id}`, { method: "PUT", body: input }).then((data) => data.rooms),
    removeType: (id: string) => request<{ rooms: RoomType[]; hidden: boolean }>(`${base}/types/${id}`, { method: "DELETE" }),
    saveSettings: (input: Partial<RoomSettings>) => request<{ settings: RoomSettings }>(`${base}/settings`, { method: "PATCH", body: input }).then((data) => data.settings),
    bookings: (filter: BookingFilter) => {
      const query = new URLSearchParams();
      for (const [key, value] of Object.entries(filter)) if (value !== undefined && value !== "") query.set(key, String(value));
      return request<BookingPage>(`${base}/bookings?${query.toString()}`);
    },
    receipt: (bookingId: string) => requestBlob(`${base}/bookings/${bookingId}/receipt`),
    cancel: (bookingId: string, input: { reason: string; notifyGuest: boolean; refundPaise: number }) =>
      request<{ booking: RoomBooking; warning: string | null }>(`${base}/bookings/${bookingId}/cancel`, { method: "POST", body: input }),
    refund: (bookingId: string, input: { amountPaise: number; note?: string | null }) =>
      request<{ booking: RoomBooking; warning: string | null }>(`${base}/bookings/${bookingId}/refunds`, { method: "POST", body: input }),
    refundDone: (bookingId: string, refundId: string) =>
      request<{ booking: RoomBooking }>(`${base}/bookings/${bookingId}/refunds/${refundId}/done`, { method: "POST" }).then((data) => data.booking),
    checkIn: (bookingId: string) => request<{ booking: RoomBooking }>(`${base}/bookings/${bookingId}/check-in`, { method: "POST" }).then((data) => data.booking),
    undoCheckIn: (bookingId: string) => request<{ booking: RoomBooking }>(`${base}/bookings/${bookingId}/undo-check-in`, { method: "POST" }).then((data) => data.booking),
    checkOut: (bookingId: string) => request<{ booking: RoomBooking }>(`${base}/bookings/${bookingId}/check-out`, { method: "POST" }).then((data) => data.booking),
    today: () => request<{ today: TodayCounts }>(`${base}/today`).then((data) => data.today),
    deskAvailability: (stay: StayInput & { exceptBookingId?: string }) => {
      const query = new URLSearchParams();
      for (const [key, value] of Object.entries(stay)) if (value !== undefined) query.set(key, String(value));
      return request<{ availability: DeskAvailability }>(`${base}/desk-availability?${query.toString()}`).then((data) => data.availability);
    },
    createBooking: (input: StayInput & PriceChoices & { lines: LineInput[]; guest: DeskGuest; payment: DeskPayment; notifyGuest: boolean }) =>
      request<{ booking: RoomBooking }>(`${base}/bookings`, { method: "POST", body: input }).then((data) => data.booking),
    editBooking: (bookingId: string, input: { guest?: DeskGuest; stay?: StayInput & PriceChoices & { lines: LineInput[] }; notifyGuest?: boolean }) =>
      request<{ booking: RoomBooking }>(`${base}/bookings/${bookingId}`, { method: "PATCH", body: input }).then((data) => data.booking),
    recordPayment: (bookingId: string, input: { amountPaise: number; method: HotelPaymentMethod; note?: string | null }) =>
      request<{ booking: RoomBooking }>(`${base}/bookings/${bookingId}/payments`, { method: "POST", body: input }).then((data) => data.booking),
    emailPayLink: (bookingId: string) => request<{ sent: boolean }>(`${base}/bookings/${bookingId}/pay-link-email`, { method: "POST" }),
    calendar: (from: string, days: number) => request<{ calendar: RoomCalendar }>(`${base}/calendar?from=${from}&days=${days}`).then((data) => data.calendar),
    night: (date: string) => request<{ night: NightDetail }>(`${base}/calendar/night?date=${date}`).then((data) => data.night),
    blocks: () => request<{ blocks: RoomBlock[] }>(`${base}/blocks`).then((data) => data.blocks),
    block: (input: RoomBlockInput) => request<{ block: RoomBlock }>(`${base}/blocks`, { method: "POST", body: input }).then((data) => data.block),
    unblock: (blockId: string) => request<{ ok: boolean }>(`${base}/blocks/${blockId}`, { method: "DELETE" }),
    ...roomsPricingApi<RoomBooking>(base),
  };
}

export type RoomsApi = ReturnType<typeof roomsApi>;

/** ₹2,000 or ₹2,000.50. */
export function rupees(paise: number): string {
  const whole = paise % 100 === 0;
  return `₹${(paise / 100).toLocaleString("en-IN", { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 })}`;
}

export const METHOD_LABEL: Record<RoomPaymentMethod, string> = { ONLINE: "Online (Razorpay)", CASH: "Cash", UPI: "UPI", CARD: "Card", OTHER: "Other" };

export const STATUS_LABEL: Record<RoomBookingStatus, string> = {
  PAYMENT_PENDING: "Paying now",
  CONFIRMED: "Confirmed",
  CHECKED_IN: "Checked in",
  CHECKED_OUT: "Checked out",
  CANCELLED: "Cancelled",
  EXPIRED: "Not paid",
};
