import { request } from "./http.ts";

export type RoomKind = "AC" | "NON_AC";
export type Occupancy = "SINGLE" | "DOUBLE";
export type RoomBookingStatus = "PAYMENT_PENDING" | "CONFIRMED" | "CANCELLED" | "EXPIRED";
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
  singlePaise: number;
  doublePaise: number;
  maxChildren: number;
  active: boolean;
  sortOrder: number;
};

export type RoomTypeInput = Omit<RoomType, "id" | "sortOrder"> & { sortOrder?: number };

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

export type RoomBookingLine = { roomTypeId: string; roomName: string; occupancy: Occupancy; rooms: number; ratePaise: number; amountPaise: number };

export type RoomBooking = {
  id: string;
  reference: string;
  status: RoomBookingStatus;
  checkIn: string;
  checkOut: string;
  nights: number;
  adults: number;
  children: number;
  guestName: string;
  guestPhone: string;
  guestEmail: string;
  guestAddress: string | null;
  requests: string | null;
  lines: RoomBookingLine[];
  roomsPaise: number;
  taxBps: number;
  taxPaise: number;
  totalPaise: number;
  payPlan: PayPlan;
  payNowPaise: number;
  paidPaise: number;
  balancePaise: number;
  payments: RoomPayment[];
  /** The guest's pay-balance page while money is due. */
  payLink: string | null;
  razorpayPaymentId: string | null;
  paidAt: string | null;
  cancelledAt: string | null;
  cancelReason: string | null;
  refundPaise: number | null;
  staffNote: string | null;
  createdAt: string;
};

export type RoomsOverview = { rooms: RoomType[]; settings: RoomSettings; paymentsReady: boolean };
export type BookingFilter = { search?: string; status?: RoomBookingStatus | "ACTIVE" | "BALANCE_DUE"; from?: string; to?: string; page?: number };
export type BookingPage = { bookings: RoomBooking[]; total: number; page: number; pageSize: number };

export type CalendarNight = { booked: number; held: number; blocked: number; free: number };
export type RoomCalendar = {
  from: string;
  days: string[];
  types: { id: string; name: string; kind: RoomKind; roomCount: number; active: boolean; nights: CalendarNight[] }[];
};
/** from and to are the first and last blocked nights. */
export type RoomBlock = { id: string; roomTypeId: string; roomName: string; from: string; to: string; rooms: number; reason: string | null; createdAt: string };
export type RoomBlockInput = { roomTypeId: string; from: string; to: string; rooms: number; reason?: string | null };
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
    cancel: (bookingId: string, reason: string, notifyGuest: boolean) =>
      request<{ booking: RoomBooking }>(`${base}/bookings/${bookingId}/cancel`, { method: "POST", body: { reason, notifyGuest } }).then((data) => data.booking),
    recordPayment: (bookingId: string, input: { amountPaise: number; method: HotelPaymentMethod; note?: string | null }) =>
      request<{ booking: RoomBooking }>(`${base}/bookings/${bookingId}/payments`, { method: "POST", body: input }).then((data) => data.booking),
    emailPayLink: (bookingId: string) => request<{ sent: boolean }>(`${base}/bookings/${bookingId}/pay-link-email`, { method: "POST" }),
    calendar: (from: string, days: number) => request<{ calendar: RoomCalendar }>(`${base}/calendar?from=${from}&days=${days}`).then((data) => data.calendar),
    night: (date: string) => request<{ night: NightDetail }>(`${base}/calendar/night?date=${date}`).then((data) => data.night),
    blocks: () => request<{ blocks: RoomBlock[] }>(`${base}/blocks`).then((data) => data.blocks),
    block: (input: RoomBlockInput) => request<{ block: RoomBlock }>(`${base}/blocks`, { method: "POST", body: input }).then((data) => data.block),
    unblock: (blockId: string) => request<{ ok: boolean }>(`${base}/blocks/${blockId}`, { method: "DELETE" }),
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
  CANCELLED: "Cancelled",
  EXPIRED: "Not paid",
};
