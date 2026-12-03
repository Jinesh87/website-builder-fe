import { request } from "./http.ts";

export type OfferTemplateStatus = "NOT_SUBMITTED" | "APPROVED" | "PENDING" | "REJECTED" | "PAUSED" | "DISABLED" | "UNKNOWN";

/** A shop's own WhatsApp number for sending offers to shoppers who opted in. */
export type ShopWhatsApp = {
  configured: boolean;
  enabled: boolean;
  phoneNumberId: string;
  businessAccountId: string;
  appId: string;
  accessTokenMasked: string | null;
  appSecretSet: boolean;
  displayPhone: string;
  verifiedName: string;
  webhookUrl: string;
  webhookVerifyToken: string | null;
  webhookSeenAt: string | null;
  optedInCount: number;
  siteBaseUrl: string;
  shopName: string;
};

export type ShopWhatsAppInput = {
  phoneNumberId: string;
  businessAccountId: string;
  appId: string;
  /** Blank keeps the saved value. */
  accessToken: string;
  appSecret: string;
  enabled: boolean;
};

export type OfferTemplateKind = "SINGLE" | "CAROUSEL";
export type OfferPlaceholder = { key: string; label: string; example: string };

export type OfferTemplateVersion = {
  version: number;
  metaName: string;
  body: string;
  cardBody: string | null;
  status: OfferTemplateStatus;
  rejectedReason: string | null;
  /** The site address moved since this version was submitted. */
  linkOutdated: boolean;
  createdAt: string;
};

export type OfferTemplate = {
  id: string;
  label: string;
  kind: OfferTemplateKind;
  /** Products per offer: 1, or a carousel's fixed card count. */
  cardCount: number;
  /** The newest text, the one the editor shows. */
  latest: OfferTemplateVersion;
  /** The version offers send with now; null until one is approved. */
  live: OfferTemplateVersion | null;
  placeholders: { body: OfferPlaceholder[]; card: OfferPlaceholder[] };
  defaults: { body: string; cardBody: string | null };
};

export type OfferKindInfo = { placeholders: { body: OfferPlaceholder[]; card: OfferPlaceholder[] }; defaults: { body: string; cardBody: string | null } };

export type OfferTemplates = {
  templates: OfferTemplate[];
  statusError: string | null;
  /** What a new template of each kind starts with. */
  kinds: Record<OfferTemplateKind, OfferKindInfo>;
  maxCards: number;
};

export type NewOfferTemplateInput = { label: string; kind: OfferTemplateKind; cardCount: number; body: string; cardBody: string | null };

export type ShopOffer = {
  id: string;
  templateLabel: string | null;
  products: { productId: string; name: string; priceText: string }[];
  offerText: string;
  recipients: number;
  counts: { queued: number; sent: number; delivered: number; read: number; failed: number };
  createdAt: string;
};

export type SendShopOfferInput = {
  templateId: string;
  items: { productId: string; priceText?: string }[];
  offerText: string;
};

const base = (websiteId: string) => `/websites/${websiteId}/shop/whatsapp`;

export const shopWhatsAppApi = {
  get: (websiteId: string) => request<{ whatsapp: ShopWhatsApp }>(base(websiteId)).then((data) => data.whatsapp),

  save: (websiteId: string, input: ShopWhatsAppInput) =>
    request<{ whatsapp: ShopWhatsApp }>(base(websiteId), { method: "PUT", body: input }).then((data) => data.whatsapp),

  disconnect: (websiteId: string) =>
    request<{ whatsapp: ShopWhatsApp }>(base(websiteId), { method: "DELETE" }).then((data) => data.whatsapp),

  templates: (websiteId: string) => request<OfferTemplates>(`${base(websiteId)}/templates`),

  createTemplate: (websiteId: string, input: NewOfferTemplateInput) =>
    request<OfferTemplates>(`${base(websiteId)}/templates`, { method: "POST", body: input }),

  /** A new text: saved as the next version and submitted for review. */
  editTemplate: (websiteId: string, templateId: string, input: { body: string; cardBody: string | null }) =>
    request<OfferTemplates>(`${base(websiteId)}/templates/${templateId}`, { method: "PUT", body: input }),

  renameTemplate: (websiteId: string, templateId: string, label: string) =>
    request<OfferTemplates>(`${base(websiteId)}/templates/${templateId}`, { method: "PATCH", body: { label } }),

  submitTemplate: (websiteId: string, templateId: string) =>
    request<OfferTemplates>(`${base(websiteId)}/templates/${templateId}/submit`, { method: "POST" }),

  removeTemplate: (websiteId: string, templateId: string) =>
    request<OfferTemplates>(`${base(websiteId)}/templates/${templateId}`, { method: "DELETE" }),

  offers: (websiteId: string) => request<{ offers: ShopOffer[] }>(`${base(websiteId)}/offers`).then((data) => data.offers),

  sendOffer: (websiteId: string, input: SendShopOfferInput) =>
    request<{ offer: ShopOffer }>(`${base(websiteId)}/offers`, { method: "POST", body: input }).then((data) => data.offer),
};
