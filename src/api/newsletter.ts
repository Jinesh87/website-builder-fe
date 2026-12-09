import { request, requestBlob } from "./http.ts";

export type SubscriberStatus = "SUBSCRIBED" | "UNSUBSCRIBED";
export type CampaignStatus = "DRAFT" | "SENDING" | "SENT" | "FAILED";

export type Subscriber = {
  id: string;
  email: string;
  status: SubscriberStatus;
  /** Which signup box: footer, section, blog. */
  source: string | null;
  pagePath: string | null;
  /** Latest time they (re)subscribed. */
  subscribedAt: string;
  unsubscribedAt: string | null;
  createdAt: string;
};

export type SubscriberCounts = { subscribed: number; unsubscribed: number };

export type SubscriberList = {
  items: Subscriber[];
  total: number;
  page: number;
  pageSize: number;
  counts: SubscriberCounts;
};

export type SubscriberListParams = { status?: SubscriberStatus; search?: string; page: number; pageSize: number };

export type CampaignContent = {
  subject: string;
  heading: string | null;
  body: string;
  imageUrl: string | null;
  buttonLabel: string | null;
  buttonUrl: string | null;
};

export type Campaign = CampaignContent & {
  id: string;
  status: CampaignStatus;
  /** Whose email account sent it: the client's own (free) or the platform's (counts toward the plan). */
  sender: "PLATFORM" | "OWN_ACCOUNT" | null;
  recipientCount: number;
  sentCount: number;
  failedCount: number;
  lastError: string | null;
  startedAt: string | null;
  finishedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type NewsletterQuota = {
  /** The company's own Resend/Brevo account is on: sending is free and unlimited. */
  ownAccount: boolean;
  /** Null = unlimited; 0 = the plan includes no platform sending. */
  monthlyLimit: number | null;
  usedThisMonth: number;
  remaining: number | null;
  planName: string | null;
  resetsAt: string;
};

export type NewsletterOverview = { quota: NewsletterQuota; counts: SubscriberCounts };

function toQuery(params: Partial<SubscriberListParams>): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  const text = query.toString();
  return text ? `?${text}` : "";
}

/** Newsletter of one website: /api/websites/:id/newsletter. */
export function newsletterApi(websiteId: string) {
  const base = `/websites/${websiteId}/newsletter`;
  return {
    overview: () => request<NewsletterOverview>(base),

    subscribers: (params: SubscriberListParams) => request<SubscriberList>(`${base}/subscribers${toQuery(params)}`),
    exportSubscribers: (params: Omit<SubscriberListParams, "page" | "pageSize">) =>
      requestBlob(`${base}/subscribers/export${toQuery(params)}`),
    removeSubscriber: (id: string) => request<void>(`${base}/subscribers/${id}`, { method: "DELETE" }),

    campaigns: () => request<{ campaigns: Campaign[] }>(`${base}/campaigns`).then((data) => data.campaigns),
    campaign: (id: string) => request<{ campaign: Campaign }>(`${base}/campaigns/${id}`).then((data) => data.campaign),
    createCampaign: (content: CampaignContent) =>
      request<{ campaign: Campaign }>(`${base}/campaigns`, { method: "POST", body: content }).then((data) => data.campaign),
    updateCampaign: (id: string, content: CampaignContent) =>
      request<{ campaign: Campaign }>(`${base}/campaigns/${id}`, { method: "PUT", body: content }).then((data) => data.campaign),
    removeCampaign: (id: string) => request<void>(`${base}/campaigns/${id}`, { method: "DELETE" }),
    duplicateCampaign: (id: string) =>
      request<{ campaign: Campaign }>(`${base}/campaigns/${id}/duplicate`, { method: "POST" }).then((data) => data.campaign),
    sendTest: (id: string) => request<{ sentTo: string }>(`${base}/campaigns/${id}/test`, { method: "POST" }).then((data) => data.sentTo),
    send: (id: string) =>
      request<{ campaign: Campaign }>(`${base}/campaigns/${id}/send`, { method: "POST" }).then((data) => data.campaign),
  };
}

export type NewsletterApi = ReturnType<typeof newsletterApi>;
