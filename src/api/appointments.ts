import { request } from "./http.ts";

/** A bookable time; date and times are in Indian time. */
export type AppointmentSlot = {
  id: string;
  startsAt: string;
  endsAt: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:MM, 24-hour */
  startTime: string;
  endTime: string;
  capacity: number;
  /** Pending or confirmed bookings in this slot. */
  booked: number;
};

export type AppointmentSlotPlan = {
  from: string;
  to: string;
  /** 0 = Sunday … 6 = Saturday */
  weekdays: number[];
  startTime: string;
  endTime: string;
  lengthMinutes: number;
  gapMinutes: number;
  capacity: number;
};

export type CreateSlotsResult = { created: number; skippedPast: number; skippedOverlap: number };

export function appointmentSlotsApi(websiteId: string) {
  const base = `/websites/${websiteId}/appointments/slots`;
  return {
    list: (range: { from?: string; to?: string } = {}) => {
      const params = new URLSearchParams(Object.entries(range).filter(([, value]) => value) as [string, string][]);
      const query = params.toString();
      return request<{ slots: AppointmentSlot[] }>(query ? `${base}?${query}` : base).then((data) => data.slots);
    },
    create: (plan: AppointmentSlotPlan) => request<CreateSlotsResult>(base, { method: "POST", body: plan }),
    setCapacity: (slotId: string, capacity: number) =>
      request<{ slot: AppointmentSlot }>(`${base}/${slotId}`, { method: "PATCH", body: { capacity } }).then((data) => data.slot),
    remove: (ids: string[]) => request<{ deleted: number; skippedBooked: number }>(`${base}/delete`, { method: "POST", body: { ids } }),
  };
}
