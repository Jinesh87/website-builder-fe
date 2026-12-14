import { request } from "./http.ts";

export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";

/** A visitor's booking; date and times are in Indian time. */
export type AppointmentBooking = {
  id: string;
  status: BookingStatus;
  startsAt: string;
  endsAt: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:MM, 24-hour */
  startTime: string;
  endTime: string;
  fullName: string;
  email: string;
  phone: string | null;
  /** The visitor asked for updates on WhatsApp. */
  whatsappUpdates: boolean;
  note: string | null;
  cancelledBy: "customer" | "admin" | null;
  cancelReason: string | null;
  createdAt: string;
};

export type BookingFilter = BookingStatus | "upcoming" | "";

export type BookingList = {
  items: AppointmentBooking[];
  total: number;
  page: number;
  pageSize: number;
  counts: Record<BookingStatus, number>;
};

export type BookingRules = {
  /** New bookings are confirmed at once instead of waiting for approval. */
  autoConfirm: boolean;
  /** Hours before the appointment to email a reminder; 0 = none. */
  reminderHours: number;
  /** Visitors can cancel or reschedule until this many hours before. */
  changeCutoffHours: number;
};

export function appointmentBookingsApi(websiteId: string) {
  const base = `/websites/${websiteId}/appointments`;
  return {
    list: (query: { status?: BookingFilter; q?: string; page?: number }) => {
      const entries = Object.entries(query).filter(([, value]) => value !== undefined && value !== "");
      const params = new URLSearchParams(entries.map(([key, value]) => [key, String(value)]));
      const qs = params.toString();
      return request<BookingList>(qs ? `${base}/bookings?${qs}` : `${base}/bookings`);
    },
    setStatus: (bookingId: string, status: Exclude<BookingStatus, "pending">, reason?: string) =>
      request<{ appointment: AppointmentBooking }>(`${base}/bookings/${bookingId}`, { method: "PATCH", body: { status, reason } }).then(
        (data) => data.appointment,
      ),
    rules: () => request<{ settings: BookingRules }>(`${base}/settings`).then((data) => data.settings),
    saveRules: (rules: Partial<BookingRules>) =>
      request<{ settings: BookingRules }>(`${base}/settings`, { method: "PUT", body: rules }).then((data) => data.settings),
  };
}
