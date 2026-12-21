import type { AiModelPrice, AiModelPriceInput } from "./admin-ai.ts";
import type { UserStatus } from "./auth.ts";
import { request } from "./http.ts";

export type ClientSource = "SELF_SIGNUP" | "ADMIN_CREATED";

export type ClientOwner = {
  id: string;
  fullName: string;
  email: string | null;
  /** Set only for clients whose login was created by a Super Admin. */
  username: string | null;
  phone: string | null;
  /** Hosting notices also go to `phone` on WhatsApp. */
  whatsappNotices?: boolean;
  /** Set when the client turned WhatsApp off themselves; then only they can turn it on again. */
  whatsappOptedOutAt?: string | null;
  status: UserStatus;
  emailVerified: boolean;
  lastSignedInAt: string | null;
};

export type Client = {
  id: string;
  businessName: string;
  address: string | null;
  /** More contact emails (not logins). */
  otherEmails?: string[];
  source: ClientSource;
  shopFeatureEnabled: boolean;
  appointmentsFeatureEnabled: boolean;
  chatbotFeatureEnabled: boolean;
  languagesFeatureEnabled: boolean;
  newsletterFeatureEnabled: boolean;
  supportTicketsFeatureEnabled: boolean;
  loyaltyFeatureEnabled: boolean;
  giftCardFeatureEnabled: boolean;
  accountsFeatureEnabled: boolean;
  createdAt: string;
  updatedAt: string;
  owner: ClientOwner | null;
};

export type ClientListParams = {
  search?: string;
  source?: ClientSource;
  status?: UserStatus;
  page?: number;
  pageSize?: number;
};

export type ClientList = {
  items: Client[];
  total: number;
  page: number;
  pageSize: number;
};

export type ClientDetailsInput = {
  businessName: string;
  fullName: string;
  /** Optional for clients that log in with a username. */
  email: string;
  phone: string;
  address: string;
  /** More contact emails; replaces the saved list. */
  otherEmails: string[];
  /** Only sent for clients that log in with a username. */
  username?: string;
  /** Omitted = the server's default (on when a phone is given) or unchanged. */
  whatsappNotices?: boolean;
};

export type CreateClientInput = Omit<ClientDetailsInput, "username"> & {
  username: string;
  password: string;
};

type ClientResponse = { client: Client };

const BASE = "/admin/clients";

function toQuery(params: ClientListParams): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  const text = query.toString();
  return text ? `?${text}` : "";
}

export const adminClientsApi = {
  list: (params: ClientListParams) => request<ClientList>(`${BASE}${toQuery(params)}`),

  get: (id: string) => request<ClientResponse>(`${BASE}/${id}`).then((data) => data.client),

  create: (input: CreateClientInput) =>
    request<ClientResponse>(BASE, { method: "POST", body: input }).then((data) => data.client),

  update: (id: string, input: ClientDetailsInput) =>
    request<ClientResponse>(`${BASE}/${id}`, { method: "PATCH", body: input }).then((data) => data.client),

  setShopFeature: (id: string, shopFeatureEnabled: boolean) =>
    request<ClientResponse>(`${BASE}/${id}/shop`, { method: "PATCH", body: { shopFeatureEnabled } }).then((data) => data.client),

  setAppointmentsFeature: (id: string, appointmentsFeatureEnabled: boolean) =>
    request<ClientResponse>(`${BASE}/${id}/appointments`, { method: "PATCH", body: { appointmentsFeatureEnabled } }).then(
      (data) => data.client,
    ),

  setChatbotFeature: (id: string, chatbotFeatureEnabled: boolean) =>
    request<ClientResponse>(`${BASE}/${id}/chatbot`, { method: "PATCH", body: { chatbotFeatureEnabled } }).then((data) => data.client),

  setLanguagesFeature: (id: string, languagesFeatureEnabled: boolean) =>
    request<ClientResponse>(`${BASE}/${id}/languages`, { method: "PATCH", body: { languagesFeatureEnabled } }).then(
      (data) => data.client,
    ),

  setGiftCardFeature: (id: string, giftCardFeatureEnabled: boolean) =>
    request<ClientResponse>(`${BASE}/${id}/gift-cards`, { method: "PATCH", body: { giftCardFeatureEnabled } }).then(
      (data) => data.client,
    ),
  setAccountsFeature: (id: string, accountsFeatureEnabled: boolean) =>
    request<ClientResponse>(`${BASE}/${id}/accounts`, { method: "PATCH", body: { accountsFeatureEnabled } }).then(
      (data) => data.client,
    ),

  setLoyaltyFeature: (id: string, loyaltyFeatureEnabled: boolean) =>
    request<ClientResponse>(`${BASE}/${id}/loyalty`, { method: "PATCH", body: { loyaltyFeatureEnabled } }).then(
      (data) => data.client,
    ),

  setNewsletterFeature: (id: string, newsletterFeatureEnabled: boolean) =>
    request<ClientResponse>(`${BASE}/${id}/newsletter`, { method: "PATCH", body: { newsletterFeatureEnabled } }).then(
      (data) => data.client,
    ),

  setSupportTicketsFeature: (id: string, supportTicketsFeatureEnabled: boolean) =>
    request<ClientResponse>(`${BASE}/${id}/support-tickets`, { method: "PATCH", body: { supportTicketsFeatureEnabled } }).then(
      (data) => data.client,
    ),

  suspend: (id: string) =>
    request<ClientResponse>(`${BASE}/${id}/suspend`, { method: "POST" }).then((data) => data.client),

  reactivate: (id: string) =>
    request<ClientResponse>(`${BASE}/${id}/reactivate`, { method: "POST" }).then((data) => data.client),

  setPassword: (id: string, password: string) =>
    request<ClientResponse>(`${BASE}/${id}/password`, { method: "POST", body: { password } }).then((data) => data.client),

  resendEmail: (id: string) =>
    request<{ emailSent: boolean }>(`${BASE}/${id}/resend-email`, { method: "POST" }),

  aiPrices: (id: string) => request<{ prices: AiModelPrice[] }>(`${BASE}/${id}/ai-prices`).then((data) => data.prices),

  updateAiPrices: (id: string, prices: AiModelPriceInput[]) =>
    request<{ prices: AiModelPrice[] }>(`${BASE}/${id}/ai-prices`, { method: "PUT", body: { prices } }).then((data) => data.prices),
};
