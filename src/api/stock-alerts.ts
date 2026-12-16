import { request } from "./http.ts";

/** One product option people are waiting for. `stock` is null when the option no longer exists. */
export type StockAlertGroup = {
  productId: string;
  productName: string;
  variantName: string;
  stock: number | null;
  waiting: number;
  sent: number;
  failed: number;
  lastSignupAt: string;
};

/** One back-in-stock sign-up. */
export type StockAlert = {
  id: string;
  email: string;
  productId: string;
  productName: string;
  variantName: string;
  status: "waiting" | "sent" | "failed";
  error: string | null;
  createdAt: string;
  sentAt: string | null;
};

export type StockAlertsOverview = {
  totals: { waiting: number; sent: number; failed: number };
  groups: StockAlertGroup[];
  recent: StockAlert[];
};

/** The wording of a back-in-stock email. In the message, {{buyLink}} becomes a clickable link. */
export type StockAlertTemplateFields = {
  subject: string;
  heading: string;
  message: string;
  buttonLabel: string;
  showButton: boolean;
};

/** A ready-made template (preset, id = its key) or one the shop saved. */
export type StockAlertTemplate = StockAlertTemplateFields & { id: string; name: string; preset: boolean };

export type StockAlertEmailSettings = {
  /** The id of the template in use. */
  active: string;
  presets: StockAlertTemplate[];
  templates: StockAlertTemplate[];
};

export type StockAlertTemplateInput = StockAlertTemplateFields & { name: string };

/** Back-in-stock sign-ups of one website: /api/websites/:id/stock-alerts. */
export function stockAlertsApi(websiteId: string) {
  const base = `/websites/${websiteId}/stock-alerts`;
  return {
    overview: () => request<StockAlertsOverview>(base),
    /** Waiting sign-ups per option, keyed `productId|option name in lower case`. */
    waiting: () => request<{ waiting: Record<string, number> }>(`${base}/waiting`).then((data) => data.waiting),
    remove: (id: string) => request<void>(`${base}/${id}`, { method: "DELETE" }),
    emailSettings: () => request<StockAlertEmailSettings>(`${base}/email`),
    useTemplate: (template: string) =>
      request<StockAlertEmailSettings>(`${base}/email/active`, { method: "PUT", body: { template } }),
    createTemplate: (input: StockAlertTemplateInput) =>
      request<StockAlertTemplate>(`${base}/email/templates`, { method: "POST", body: input }),
    updateTemplate: (id: string, input: StockAlertTemplateInput) =>
      request<StockAlertTemplate>(`${base}/email/templates/${id}`, { method: "PUT", body: input }),
    deleteTemplate: (id: string) => request<void>(`${base}/email/templates/${id}`, { method: "DELETE" }),
    preview: (fields: StockAlertTemplateFields) =>
      request<{ subject: string; html: string }>(`${base}/email/preview`, { method: "POST", body: fields }),
    sendTest: (fields: StockAlertTemplateFields) =>
      request<{ sentTo: string }>(`${base}/email/test`, { method: "POST", body: fields }).then((data) => data.sentTo),
  };
}

/** The key `waiting()` uses for one option. */
export function stockAlertKey(productId: string, variantName: string): string {
  return `${productId}|${variantName.trim().toLowerCase()}`;
}
