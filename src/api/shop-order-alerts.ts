import { request } from "./http.ts";

export type OrderAlertTemplateStatus = "NOT_SUBMITTED" | "APPROVED" | "PENDING" | "REJECTED" | "PAUSED" | "DISABLED" | "UNKNOWN";

/** Shop → WhatsApp offers → New order alerts: the shop's own number messages the owner about each website order. */
export type OrderAlerts = {
  connected: boolean;
  displayPhone: string;
  enabled: boolean;
  /** Saved numbers, e.g. "+91 98470 12345". */
  numbers: string[];
  template: { name: string; status: OrderAlertTemplateStatus; rejectedReason: string | null } | null;
  templateError: string | null;
  /** A sample alert as the phone shows it. */
  preview: string;
  /** The alert has an "Open order" button. */
  hasButton: boolean;
  recent: {
    id: string;
    /** Null for a test message. */
    orderNumber: number | null;
    toPhone: string;
    status: "SENT" | "DELIVERED" | "READ" | "FAILED";
    error: string | null;
    createdAt: string;
  }[];
};

export const MAX_ALERT_NUMBERS = 3;

export function shopOrderAlertsApi(websiteId: string) {
  const base = `/websites/${websiteId}/shop/whatsapp/order-alerts`;
  const unwrap = (data: { alerts: OrderAlerts }) => data.alerts;
  return {
    get: () => request<{ alerts: OrderAlerts }>(base).then(unwrap),
    save: (input: { enabled: boolean; numbers: string[] }) =>
      request<{ alerts: OrderAlerts }>(base, { method: "PUT", body: input }).then(unwrap),
    /** Sends the alert template to Meta for review when it isn't there yet. */
    submitTemplate: () => request<{ alerts: OrderAlerts }>(`${base}/template`, { method: "POST" }).then(unwrap),
    /** A sample alert to every saved number. */
    sendTest: () => request<{ alerts: OrderAlerts }>(`${base}/test`, { method: "POST" }).then(unwrap),
  };
}
