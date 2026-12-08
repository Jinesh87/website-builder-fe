import { request } from "./http.ts";

/** Connects balance; all amounts are whole connects. */
export type Wallet = {
  balance: number;
  /** False until the platform admin has added Razorpay keys. */
  paymentsEnabled: boolean;
  connectsPerRupee: number;
  /** Connects are bought in multiples of this. */
  packSize: number;
  minPurchase: number;
  maxPurchase: number;
  /** Connects required before AI features. 0 means any balance above zero. */
  minAiBalance: number;
  /** The monthly auto top-up, while it can still charge. */
  autoTopup: AutoTopup | null;
  /** Free connects from the platform that can still be spent (part of `balance`), soonest expiry first. */
  freeConnects: FreeConnects[];
};

/** Free connects are spent before bought ones; what's left is removed after `expiresAt`. */
export type FreeConnects = { id: string; connects: number; remaining: number; expiresAt: string; note: string | null };

/** A Razorpay subscription's state. AUTHENTICATED / ACTIVE charge on schedule; PENDING is retrying a failed charge. */
export type AutopayStatus =
  | "CREATED"
  | "AUTHENTICATED"
  | "ACTIVE"
  | "PENDING"
  | "HALTED"
  | "PAUSED"
  | "CANCELLED"
  | "COMPLETED"
  | "EXPIRED";

/** Razorpay will charge on schedule, or is retrying. HALTED and PAUSED have stopped charging. */
export function isAutopayLive(status: AutopayStatus): boolean {
  return status === "AUTHENTICATED" || status === "ACTIVE" || status === "PENDING";
}

export type AutoTopup = {
  status: AutopayStatus;
  connects: number;
  amountPaise: number;
  nextChargeAt: string | null;
};

/** What Razorpay Checkout needs to approve an autopay mandate. */
export type SubscriptionCheckout = {
  subscriptionId: string;
  keyId: string;
  amountPaise: number;
  currency: string;
  businessName: string;
  description: string;
  prefill: { name: string; email?: string; contact?: string };
  /** First charge; null = charged as soon as the mandate is approved. */
  startsAt: string | null;
};

export type SubscriptionConfirmation = { razorpaySubscriptionId: string; razorpayPaymentId: string; razorpaySignature: string };

export type WalletTransaction = {
  id: string;
  type: "CREDIT" | "DEBIT";
  source: "TOPUP" | "AI_USAGE" | "ADJUSTMENT" | "HOSTING" | "FREE_CONNECTS";
  amount: number;
  balanceAfter: number;
  description: string;
  createdAt: string;
};

export type WalletTransactionPage = { transactions: WalletTransaction[]; total: number; page: number; pageSize: number };

/** Connects spent on AI in a month (or a whole year when `month` is null). */
export type AiUsageSummary = {
  year: number;
  month: number | null;
  connects: number;
  calls: number;
  byFeature: Array<{ scope: string; label: string; calls: number; connects: number }>;
};

export type TopupCheckout = {
  orderId: string;
  keyId: string;
  connects: number;
  amountPaise: number;
  currency: string;
  businessName: string;
  prefill: { name: string; email?: string; contact?: string };
};

export type TopupConfirmation = { razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string };

export type PaymentConfig = {
  configured: boolean;
  mode: "test" | "live" | null;
  razorpayKeyId: string | null;
  razorpayKeySecretMasked: string | null;
  webhookConfigured: boolean;
  updatedAt: string | null;
};

export type PaymentConfigInput = {
  razorpayKeyId: string;
  /** Leave empty to keep the stored secret. */
  razorpayKeySecret?: string;
  razorpayWebhookSecret?: string;
};

const BASE = "/account/wallet";

export const walletApi = {
  get: () => request<{ wallet: Wallet }>(BASE).then((data) => data.wallet),
  transactions: (page = 1, pageSize = 20) =>
    request<WalletTransactionPage>(`${BASE}/transactions?${new URLSearchParams({ page: String(page), pageSize: String(pageSize) })}`),
  /** Current month when no period is given. */
  usage: () => request<{ usage: AiUsageSummary }>(`${BASE}/usage`).then((data) => data.usage),
  createTopup: (connects: number) =>
    request<{ checkout: TopupCheckout }>(`${BASE}/topups`, { method: "POST", body: { connects } }).then((data) => data.checkout),
  confirmTopup: (input: TopupConfirmation) =>
    request<{ wallet: Wallet; transaction: WalletTransaction | null }>(`${BASE}/topups/verify`, { method: "POST", body: input }),
  /** Starts a monthly auto top-up; the first pack is bought when the mandate is approved. */
  setupAutoTopup: (connects: number) =>
    request<{ checkout: SubscriptionCheckout }>(`${BASE}/auto-topup`, { method: "POST", body: { connects } }).then(
      (data) => data.checkout,
    ),
  confirmAutoTopup: (input: SubscriptionConfirmation) =>
    request<{ wallet: Wallet }>(`${BASE}/auto-topup/verify`, { method: "POST", body: input }).then((data) => data.wallet),
  cancelAutoTopup: () => request<{ wallet: Wallet }>(`${BASE}/auto-topup`, { method: "DELETE" }).then((data) => data.wallet),
};

export const adminPaymentsApi = {
  get: () => request<{ config: PaymentConfig }>("/admin/settings/payments").then((data) => data.config),
  update: (input: PaymentConfigInput) =>
    request<{ config: PaymentConfig }>("/admin/settings/payments", { method: "PUT", body: input }).then((data) => data.config),
  revealSecrets: () =>
    request<{ secrets: { razorpayKeySecret: string | null; razorpayWebhookSecret: string | null } }>(
      "/admin/settings/payments/secrets",
    ).then((data) => data.secrets),
};

export type RazorpayPartnerMode = "test" | "live";

/** One client's saved values: the development client (Test) or the production client (Live). */
export type RazorpayPartnerClient = {
  configured: boolean;
  clientId: string | null;
  clientSecretMasked: string | null;
  webhookConfigured: boolean;
};

export type RazorpayPartnerSettings = {
  /** The client for the platform's current mode is saved, so shops can connect. */
  configured: boolean;
  /** The whole platform's current mode. */
  mode: RazorpayPartnerMode;
  test: RazorpayPartnerClient;
  live: RazorpayPartnerClient;
  /** Register on the partner app as the OAuth redirect URL. */
  redirectUri: string;
  /** Set as the partner app's webhook URL. */
  webhookUrl: string;
  webhookEvents: string[];
  updatedAt: string | null;
};

/** Saves `mode`'s client and switches the whole platform to that mode. */
export type RazorpayPartnerInput = {
  clientId: string;
  clientSecret?: string;
  webhookSecret?: string;
  mode: RazorpayPartnerMode;
};

/** The platform's Razorpay Technology Partner app, used for "Connect with Razorpay" on shops. */
export const adminRazorpayPartnerApi = {
  get: () => request<{ partner: RazorpayPartnerSettings }>("/admin/settings/payments/partner").then((data) => data.partner),
  update: (input: RazorpayPartnerInput) =>
    request<{ partner: RazorpayPartnerSettings }>("/admin/settings/payments/partner", { method: "PUT", body: input }).then(
      (data) => data.partner,
    ),
  revealSecrets: (mode: RazorpayPartnerMode) =>
    request<{ secrets: { clientSecret: string | null; webhookSecret: string | null } }>(
      `/admin/settings/payments/partner/secrets?mode=${mode}`,
    ).then((data) => data.secrets),
};

export function formatPaise(paise: number, currency = "INR"): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: paise % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(paise / 100);
}

/** Connects are tracked to a thousandth, e.g. "1,234.567". */
export function formatConnectsNumber(connects: number): string {
  return connects.toLocaleString("en-IN", { maximumFractionDigits: 3 });
}

export function formatConnects(connects: number): string {
  return `${formatConnectsNumber(connects)} ${connects === 1 ? "connect" : "connects"}`;
}

export type BillingSettings = {
  market: {
    /** Rupees per US dollar from the exchange-rate provider. */
    rate: number;
    rateDate: string | null;
    source: string;
    fetchedAt: string | null;
  };
  /** Rupees the super admin adds per US dollar. */
  margin: number;
  /** Market rate plus margin. */
  effectiveRate: number;
  connectsPerRupee: number;
  connectsPerUsd: number;
  /** Connects required before AI features. 0 means any balance above zero. */
  minAiBalance: number;
};

export const adminBillingApi = {
  get: () => request<{ billing: BillingSettings }>("/admin/settings/billing").then((data) => data.billing),
  update: (input: { margin: number; minBalance: number }) =>
    request<{ billing: BillingSettings }>("/admin/settings/billing", { method: "PUT", body: input }).then((data) => data.billing),
  refreshRate: () =>
    request<{ billing: BillingSettings }>("/admin/settings/billing/refresh-rate", { method: "POST" }).then((data) => data.billing),
};

/** Same rounding as the server: nearest paisa, so 50 connects = ₹16.67. */
export function connectsPriceInPaise(connects: number, connectsPerRupee: number): number {
  return Math.round((connects * 100) / connectsPerRupee);
}

type ClientRef = { id: string; businessName: string };
type UserRef = { id: string; fullName: string; email: string | null } | null;

export type AdminListParams = {
  search?: string;
  month?: number | "";
  year?: number | "";
  page?: number;
  pageSize?: number;
};

export type AdminWalletTransaction = WalletTransaction & {
  client: ClientRef;
  user: UserRef;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
};

export type AdminTransactionsResponse = {
  items: AdminWalletTransaction[];
  /** In connects, except the counts. */
  summary: {
    purchased: number;
    purchaseCount: number;
    aiUsage: number;
    adjustments: number;
    heldBalance: number;
    fundedWallets: number;
  };
  total: number;
  page: number;
  pageSize: number;
};

export type PaymentStatus = "CREATED" | "PAID" | "FAILED";

export type AdminPaymentKind = "CONNECTS" | "HOSTING";

export type AdminPayment = {
  id: string;
  kind: AdminPaymentKind;
  /** Short line under the amount: connects pack or hosting plan. */
  label: string;
  razorpayOrderId: string;
  razorpayPaymentId: string | null;
  /** Connects credited for CONNECTS payments; null for hosting. */
  connects: number | null;
  amountPaise: number;
  currency: string;
  status: PaymentStatus;
  failureReason: string | null;
  createdAt: string;
  paidAt: string | null;
  client: ClientRef;
  user: UserRef;
};

export type AdminPaymentsResponse = {
  items: AdminPayment[];
  summary: {
    paidPaise: number;
    paidCount: number;
    paidConnectsPaise: number;
    paidHostingPaise: number;
    failedCount: number;
    pendingCount: number;
  };
  total: number;
  page: number;
  pageSize: number;
};

function toQuery(params: Record<string, string | number | undefined>): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  const text = query.toString();
  return text ? `?${text}` : "";
}

export const adminWalletApi = {
  transactions: (params: AdminListParams & { type?: WalletTransaction["type"] | ""; source?: WalletTransaction["source"] | "" }) =>
    request<AdminTransactionsResponse>(`/admin/wallet/transactions${toQuery(params)}`),
  payments: (params: AdminListParams & { status?: PaymentStatus | "" }) =>
    request<AdminPaymentsResponse>(`/admin/wallet/payments${toQuery(params)}`),
};
