import { request, requestBlob } from "./http.ts";

export type ReportGroup = "day" | "week" | "month";
export type RoomReportQuery = { from: string; to: string };

export type RoomReport = {
  from: string;
  to: string;
  group: ReportGroup;
  totals: {
    bookings: number;
    roomNightsBooked: number;
    roomNightsStayed: number;
    roomNightsOpen: number;
    occupancyPct: number;
    bookedPaise: number;
    receivedPaise: number;
    refundedPaise: number;
    balanceDuePaise: number;
    cancelled: number;
  };
  trend: { key: string; bookings: number; receivedPaise: number }[];
  byType: { roomTypeId: string; name: string; bookings: number; roomNights: number; amountPaise: number; stayed: number; open: number; occupancyPct: number }[];
  pending: { id: string; reference: string; guestName: string; checkIn: string; checkOut: string; totalPaise: number; balancePaise: number }[];
  cancelledList: { id: string; reference: string; guestName: string; checkIn: string; cancelledOn: string; totalPaise: number; refundedPaise: number }[];
};

/** Rooms → Reports, the owner's. */
export function roomReportsApi(websiteId: string) {
  const base = `/websites/${websiteId}/rooms/reports`;
  const qs = (query: RoomReportQuery) => new URLSearchParams(query).toString();
  return {
    report: (query: RoomReportQuery) => request<{ report: RoomReport }>(`${base}?${qs(query)}`).then((data) => data.report),
    download: (query: RoomReportQuery, format: "xlsx" | "pdf") => requestBlob(`${base}/download?${qs(query)}&format=${format}`),
  };
}
