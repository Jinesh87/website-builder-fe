import { request } from "./http.ts";

export type RoomKind = "AC" | "NON_AC";
export type Occupancy = "SINGLE" | "DOUBLE";
export type RoomBookingStatus = "PAYMENT_PENDING" | "CONFIRMED" | "CANCELLED" | "EXPIRED";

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
  razorpayPaymentId: string | null;
  paidAt: string | null;
  cancelledAt: string | null;
  cancelReason: string | null;
  refundPaise: number | null;
  staffNote: string | null;
  createdAt: string;
};

export type RoomsOverview = { rooms: RoomType[]; settings: RoomSettings; paymentsReady: boolean };
export type BookingFilter = { search?: string; status?: RoomBookingStatus | "ACTIVE"; from?: string; to?: string; page?: number };
export type BookingPage = { bookings: RoomBooking[]; total: number; page: number; pageSize: number };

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
  };
}

export type RoomsApi = ReturnType<typeof roomsApi>;

/** ₹2,000 or ₹2,000.50. */
export function rupees(paise: number): string {
  const whole = paise % 100 === 0;
  return `₹${(paise / 100).toLocaleString("en-IN", { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 })}`;
}

export const STATUS_LABEL: Record<RoomBookingStatus, string> = {
  PAYMENT_PENDING: "Paying now",
  CONFIRMED: "Confirmed",
  CANCELLED: "Cancelled",
  EXPIRED: "Not paid",
};
