import { request } from "./http.ts";

/** Shop → Loyalty points rules. */
export type LoyaltySettings = {
  enabled: boolean;
  /** Points earned for every ₹100 paid for products. */
  earnPointsPer100: number;
  /** What one point takes off at checkout, in paise. */
  pointValuePaise: number;
  minRedeemPoints: number;
  /** Points pay for at most this share of an order's products. */
  maxRedeemPercent: number;
  /** Months until points expire; null = never. */
  expiryMonths: number | null;
};

export type LoyaltySummary = {
  given: number;
  used: number;
  expired: number;
  outstanding: number;
  outstandingValuePaise: number;
  members: number;
};

export type LoyaltyMember = {
  customerId: string;
  fullName: string;
  email: string;
  balance: number;
  earned: number;
  used: number;
  lastActivityAt: string | null;
};

export type LoyaltyEntryKind = "EARN" | "REDEEM" | "REFUND" | "REVOKE" | "EXPIRE" | "ADJUST";

export type LoyaltyEntry = {
  id: string;
  kind: LoyaltyEntryKind;
  points: number;
  note: string | null;
  orderNumber: number | null;
  createdAt: string;
  remaining: number;
  expiresAt: string | null;
};

export type LoyaltyMembersPage = { items: LoyaltyMember[]; total: number; pageSize: number };

export function shopLoyaltyApi(websiteId: string) {
  const base = `/websites/${websiteId}/loyalty`;
  return {
    settings: () => request<{ settings: LoyaltySettings }>(`${base}/settings`).then((data) => data.settings),
    saveSettings: (patch: Partial<LoyaltySettings>) =>
      request<{ settings: LoyaltySettings }>(`${base}/settings`, { method: "PATCH", body: patch }).then((data) => data.settings),
    summary: () => request<{ summary: LoyaltySummary }>(`${base}/summary`).then((data) => data.summary),
    members: (query: { search?: string; page?: number }) => {
      const params = new URLSearchParams();
      if (query.search?.trim()) params.set("search", query.search.trim());
      if (query.page && query.page > 1) params.set("page", String(query.page));
      const qs = params.toString();
      return request<LoyaltyMembersPage>(`${base}/members${qs ? `?${qs}` : ""}`);
    },
    history: (customerId: string) => request<{ balance: number; entries: LoyaltyEntry[] }>(`${base}/members/${customerId}`),
    adjust: (customerId: string, input: { points: number; note: string }) =>
      request<{ balance: number }>(`${base}/members/${customerId}/adjust`, { method: "POST", body: input }),
  };
}

export type ShopLoyaltyApi = ReturnType<typeof shopLoyaltyApi>;

/** How each kind of entry reads in a history list. */
export const ENTRY_LABEL: Record<LoyaltyEntryKind, string> = {
  EARN: "Earned",
  REDEEM: "Used",
  REFUND: "Given back",
  REVOKE: "Taken back",
  EXPIRE: "Expired",
  ADJUST: "Adjusted",
};

export const formatPoints = (points: number) => points.toLocaleString("en-IN");
