import { request } from "./http.ts";

export type HostingNoticeKind =
  | "RENEWAL_REMINDER"
  | "OVERDUE_REMINDER"
  | "PAID"
  | "EXPIRED"
  | "SUSPENDED"
  | "AUTOPAY_STOPPED";

export type WhatsAppTemplateVersion = {
  version: number;
  /** Meta template name, e.g. "hosting_renewal_reminder_v2". */
  name: string;
  /** Text with named placeholders, e.g. "Hello {name}, …". */
  body: string;
  /** Meta's review status (APPROVED, PENDING, REJECTED, …); null = not submitted yet. */
  status: string | null;
  rejectedReason: string | null;
};

export type WhatsAppTemplate = {
  kind: HostingNoticeKind;
  label: string;
  placeholders: { key: string; label: string; example: string }[];
  defaultBody: string;
  /** The newest text, the one the editor shows. */
  latest: WhatsAppTemplateVersion;
  /** The version notices send now; null when none is approved yet. */
  live: WhatsAppTemplateVersion | null;
};

export type WhatsAppConfig = {
  configured: boolean;
  enabled: boolean;
  phoneNumberId: string;
  businessAccountId: string;
  accessTokenMasked: string | null;
  appSecretSet: boolean;
  webhookUrl: string;
  webhookVerifyToken: string | null;
  events: Record<HostingNoticeKind, boolean>;
  templates: WhatsAppTemplate[];
  templatesError: string | null;
  updatedAt: string | null;
};

export type WhatsAppConfigInput = {
  phoneNumberId: string;
  businessAccountId: string;
  /** Empty keeps the stored token. */
  accessToken: string;
  /** Empty keeps the stored secret. */
  appSecret: string;
  enabled: boolean;
  events: Record<HostingNoticeKind, boolean>;
};

export type WhatsAppMessageStatus = "SENT" | "DELIVERED" | "READ" | "FAILED";

export type WhatsAppMessage = {
  id: string;
  toPhone: string;
  kind: string;
  template: string;
  status: WhatsAppMessageStatus;
  error: string | null;
  recipientName: string | null;
  createdAt: string;
  updatedAt: string;
};

export type SubmitTemplatesResult = {
  submitted: string[];
  failed: { name: string; error: string }[];
  view: WhatsAppConfig;
};

type ConfigResponse = { config: WhatsAppConfig };

const BASE = "/admin/settings/whatsapp";

export const adminWhatsAppApi = {
  get: () => request<ConfigResponse>(BASE).then((data) => data.config),

  update: (input: WhatsAppConfigInput) =>
    request<ConfigResponse>(BASE, { method: "PUT", body: input }).then((data) => data.config),

  submitTemplates: () => request<SubmitTemplatesResult>(`${BASE}/templates`, { method: "POST" }),

  /** Submits the new text to Meta as the next version; the current live text keeps sending meanwhile. */
  editTemplate: (kind: HostingNoticeKind, body: string) =>
    request<ConfigResponse>(`${BASE}/templates/${kind}`, { method: "PUT", body: { body } }).then((data) => data.config),

  resetTemplate: (kind: HostingNoticeKind) =>
    request<ConfigResponse>(`${BASE}/templates/${kind}/reset`, { method: "POST" }).then((data) => data.config),

  sendTest: (phone: string) => request<{ to: string; waMessageId: string; template: string }>(`${BASE}/test`, { method: "POST", body: { phone } }),

  messages: () => request<{ messages: WhatsAppMessage[] }>(`${BASE}/messages`).then((data) => data.messages),
};
