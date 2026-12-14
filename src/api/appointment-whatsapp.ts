import { request } from "./http.ts";

export type BookingTemplateStatus = "NOT_SUBMITTED" | "APPROVED" | "PENDING" | "REJECTED" | "PAUSED" | "DISABLED" | "UNKNOWN";
export type BookingMessageKind = "requested" | "confirmed" | "rescheduled" | "cancelled" | "reminder" | "completed";

export type BookingTemplate = {
  kind: BookingMessageKind;
  label: string;
  name: string;
  /** With {{1}} name, {{2}} business, {{3}} date and time. */
  body: string;
  status: BookingTemplateStatus;
  rejectedReason: string | null;
};

export type BookingWhatsAppMessage = {
  id: string;
  kind: BookingMessageKind | string;
  toPhone: string;
  fullName: string;
  status: "SENT" | "DELIVERED" | "READ" | "FAILED";
  error: string | null;
  createdAt: string;
};

/** Appointments → WhatsApp: booking updates sent from the website's own number. */
export type BookingWhatsApp = {
  enabled: boolean;
  connected: boolean;
  displayPhone: string;
  verifiedName: string;
  templates: BookingTemplate[];
  templatesError: string | null;
  recent: BookingWhatsAppMessage[];
};

export function appointmentWhatsAppApi(websiteId: string) {
  const base = `/websites/${websiteId}/appointments/whatsapp`;
  return {
    get: () => request<{ whatsapp: BookingWhatsApp }>(base).then((data) => data.whatsapp),
    setEnabled: (enabled: boolean) =>
      request<{ whatsapp: BookingWhatsApp }>(base, { method: "PUT", body: { enabled } }).then((data) => data.whatsapp),
    /** Sends the templates Meta doesn't have yet for review. */
    submitTemplates: () =>
      request<{ whatsapp: BookingWhatsApp }>(`${base}/templates`, { method: "POST" }).then((data) => data.whatsapp),
  };
}
