import { request } from "./http.ts";
import type { WhatsAppUpdatesView } from "../components/whatsapp/WhatsAppUpdatesCard.tsx";

export type RoomWhatsAppMessage = { id: string; kind: string; reference: string; guestName: string; toPhone: string; status: "SENT" | "DELIVERED" | "READ" | "FAILED"; error: string | null; sentAt: string };

/** Rooms → Settings → WhatsApp: guest updates sent from the website's own number. */
export type RoomWhatsApp = WhatsAppUpdatesView & { displayPhone: string; recent: RoomWhatsAppMessage[] };

export const ROOM_MESSAGE_LABEL: Record<string, string> = {
  confirmed: "Booking confirmed",
  "balance-paid": "Payment received",
  updated: "Booking changed",
  cancelled: "Cancelled",
  refund: "Refund",
  reminder: "Reminder",
};

export function roomWhatsAppApi(websiteId: string) {
  const base = `/websites/${websiteId}/rooms/whatsapp`;
  return {
    get: () => request<{ whatsapp: RoomWhatsApp }>(base).then((data) => data.whatsapp),
    setEnabled: (enabled: boolean) => request<{ whatsapp: RoomWhatsApp }>(base, { method: "PUT", body: { enabled } }).then((data) => data.whatsapp),
    submitTemplates: () => request<{ whatsapp: RoomWhatsApp }>(`${base}/templates`, { method: "POST" }).then((data) => data.whatsapp),
  };
}
