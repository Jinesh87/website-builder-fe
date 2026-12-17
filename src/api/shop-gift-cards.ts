import { request } from "./http.ts";

/** Shop → Gift cards settings. */
export type GiftCardSettings = {
  enabled: boolean;
  amountsPaise: number[];
  customAmount: boolean;
  minCustomPaise: number;
  maxCustomPaise: number;
  /** null = cards never expire. */
  validityMonths: number | null;
  cardColor: string;
  imageMediaId: string | null;
  imageUrl: string | null;
  terms: string | null;
};

export type GiftCardStatus = "scheduled" | "sent" | "issued" | "undelivered" | "partly_used" | "used" | "expired" | "disabled" | "cancelled";

export type GiftCardSummary = {
  soldCount: number;
  soldPaise: number;
  issuedCount: number;
  issuedPaise: number;
  redeemedPaise: number;
  outstandingPaise: number;
  expiredPaise: number;
  scheduledCount: number;
};

export type GiftCardRow = {
  id: string;
  code: string;
  source: "purchase" | "manual";
  status: GiftCardStatus;
  statusText: string;
  initialPaise: number;
  balancePaise: number;
  buyerName: string | null;
  buyerEmail: string | null;
  recipientName: string;
  recipientEmail: string | null;
  message: string | null;
  sendAt: string;
  sentAt: string | null;
  expiresAt: string | null;
  deliveryError: string | null;
  createdAt: string;
};

export type GiftCardEntryKind = "ISSUE" | "REDEEM" | "REFUND" | "EXPIRE" | "ADJUST";

export type GiftCardEntry = {
  id: string;
  kind: GiftCardEntryKind;
  amountPaise: number;
  balancePaise: number;
  note: string | null;
  orderId: string | null;
  orderNumber: number | null;
  createdAt: string;
};

export type GiftCardDetail = GiftCardRow & { entries: GiftCardEntry[] };

export type GiftCardPage = { cards: GiftCardRow[]; total: number; page: number; pageSize: number };

export type GiftCardIssueInput = {
  amountPaise: number;
  recipientName: string;
  recipientEmail?: string | null;
  message?: string | null;
  sendEmail: boolean;
  sendDate?: string;
};

export type GiftCardUpdate = {
  disabled?: boolean;
  /** YYYY-MM-DD, or null for never. */
  expiresOn?: string | null;
  recipientName?: string;
  recipientEmail?: string | null;
};

export function shopGiftCardsApi(websiteId: string) {
  const base = `/websites/${websiteId}/gift-cards`;
  return {
    settings: () => request<{ settings: GiftCardSettings }>(`${base}/settings`).then((data) => data.settings),
    saveSettings: (patch: Partial<Omit<GiftCardSettings, "imageUrl">>) =>
      request<{ settings: GiftCardSettings }>(`${base}/settings`, { method: "PATCH", body: patch }).then((data) => data.settings),
    summary: () => request<{ summary: GiftCardSummary }>(`${base}/summary`).then((data) => data.summary),
    list: (query: { search?: string; status?: GiftCardStatus | ""; page?: number }) => {
      const params = new URLSearchParams();
      if (query.search?.trim()) params.set("search", query.search.trim());
      if (query.status) params.set("status", query.status);
      if (query.page && query.page > 1) params.set("page", String(query.page));
      const qs = params.toString();
      return request<GiftCardPage>(`${base}/cards${qs ? `?${qs}` : ""}`);
    },
    detail: (id: string) => request<{ card: GiftCardDetail }>(`${base}/cards/${id}`).then((data) => data.card),
    issue: (input: GiftCardIssueInput) =>
      request<{ card: GiftCardDetail }>(`${base}/cards`, { method: "POST", body: input }).then((data) => data.card),
    update: (id: string, patch: GiftCardUpdate) =>
      request<{ card: GiftCardDetail }>(`${base}/cards/${id}`, { method: "PATCH", body: patch }).then((data) => data.card),
    resend: (id: string) =>
      request<{ card: GiftCardDetail }>(`${base}/cards/${id}/resend`, { method: "POST" }).then((data) => data.card),
  };
}

export type ShopGiftCardsApi = ReturnType<typeof shopGiftCardsApi>;

/** How each kind of entry reads in a card's history. */
export const GIFT_ENTRY_LABEL: Record<GiftCardEntryKind, string> = {
  ISSUE: "Card value",
  REDEEM: "Spent",
  REFUND: "Given back",
  EXPIRE: "Expired",
  ADJUST: "Changed by the shop",
};

/** Badge colours per status. */
export const GIFT_STATUS_TONE: Record<GiftCardStatus, string> = {
  scheduled: "bg-sky-50 text-sky-700",
  sent: "bg-emerald-50 text-emerald-700",
  issued: "bg-emerald-50 text-emerald-700",
  undelivered: "bg-amber-50 text-amber-800",
  partly_used: "bg-violet-50 text-violet-700",
  used: "bg-canvas text-ink-muted",
  expired: "bg-canvas text-ink-muted",
  disabled: "bg-red-50 text-red-700",
  cancelled: "bg-canvas text-ink-muted",
};

export const GIFT_STATUS_FILTERS: { value: GiftCardStatus | ""; label: string }[] = [
  { value: "", label: "All cards" },
  { value: "scheduled", label: "Scheduled" },
  { value: "sent", label: "Sent, not used" },
  { value: "issued", label: "Issued, not used" },
  { value: "partly_used", label: "Partly used" },
  { value: "used", label: "Used up" },
  { value: "undelivered", label: "Not delivered" },
  { value: "expired", label: "Expired" },
  { value: "disabled", label: "Disabled" },
];
