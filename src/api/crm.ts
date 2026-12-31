import { request, requestBlob } from "./http.ts";

export type LeadStage = "NEW" | "CONTACTED" | "QUALIFIED" | "PROPOSAL_SENT" | "NEGOTIATION" | "WON" | "LOST" | "ON_HOLD" | "SPAM";
export type LeadSource = "WEBSITE" | "WHATSAPP" | "PHONE" | "EMAIL" | "SOCIAL_MEDIA" | "MANUAL";
export type LeadOrigin = "CONTACT_FORM" | "QUOTE_REQUEST" | "PRICE_REQUEST" | "MANUAL";
export type LeadPriority = "HIGH" | "MEDIUM" | "LOW";
export type CrmRole = "ADMIN" | "MANAGER" | "STAFF";
export type LoggedKind = "NOTE" | "CALL" | "MEETING" | "EMAIL_LOGGED" | "WHATSAPP_LOGGED";
export type LeadSort = "newest" | "oldest" | "updated" | "priority" | "name";

export type LeadPerson = { id: string; fullName: string };

export type Lead = {
  id: string;
  websiteId: string;
  websiteName: string;
  referenceId: string;
  name: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  subject: string;
  message: string;
  fields: { label: string; value: string }[];
  stage: LeadStage;
  source: LeadSource;
  origin: LeadOrigin;
  priority: LeadPriority;
  tags: string[];
  owner: LeadPerson | null;
  createdBy: LeadPerson | null;
  lostReason: string | null;
  read: boolean;
  createdAt: string;
  updatedAt: string;
  stageChangedAt: string | null;
};

export type LeadActivity = {
  id: string;
  kind: string;
  body: string | null;
  meta: Record<string, unknown> | null;
  actorName: string | null;
  createdAt: string;
};

export type LeadFile = { id: string; label: string; fileName: string; mimeType: string; sizeBytes: number };
export type LeadDetail = { lead: Lead; activity: LeadActivity[]; files: LeadFile[] };

export type LeadFilter = {
  search?: string;
  stage?: LeadStage | "ALL" | "OPEN";
  source?: LeadSource;
  origin?: LeadOrigin;
  priority?: LeadPriority;
  tag?: string;
  owner?: string;
  websiteId?: string;
  from?: string;
  to?: string;
  sort?: LeadSort;
  page?: number;
  pageSize?: number;
};

export type LeadPage = { items: Lead[]; total: number; page: number; pageSize: number; counts: Record<LeadStage | "ALL", number> };

export type CrmMeta = {
  role: CrmRole;
  me: LeadPerson;
  people: (LeadPerson & { role: CrmRole })[];
  websites: { id: string; name: string }[];
  tags: string[];
};

export type LeadInput = {
  websiteId: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  company?: string | null;
  subject?: string | null;
  message?: string | null;
  source: LeadSource;
  priority?: LeadPriority;
  tags?: string[];
  ownerId?: string | null;
};

export type LeadUpdate = Partial<Omit<LeadInput, "websiteId" | "ownerId" | "message">> & { stage?: LeadStage; lostReason?: string | null; read?: boolean };

const base = "/crm";

export const crmApi = {
  meta: () => request<CrmMeta>(`${base}/meta`),
  list: (filter: LeadFilter) => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(filter)) if (value !== undefined && value !== "") query.set(key, String(value));
    return request<LeadPage>(`${base}/leads?${query.toString()}`);
  },
  get: (id: string) => request<LeadDetail>(`${base}/leads/${id}`),
  create: (input: LeadInput) => request<{ lead: Lead }>(`${base}/leads`, { method: "POST", body: input }).then((data) => data.lead),
  update: (id: string, input: LeadUpdate) => request<{ lead: Lead }>(`${base}/leads/${id}`, { method: "PATCH", body: input }).then((data) => data.lead),
  assign: (id: string, ownerId: string | null) => request<{ lead: Lead }>(`${base}/leads/${id}/assign`, { method: "POST", body: { ownerId } }).then((data) => data.lead),
  log: (id: string, input: { kind: LoggedKind; body: string }) =>
    request<{ lead: Lead }>(`${base}/leads/${id}/activity`, { method: "POST", body: input }).then((data) => data.lead),
  reply: (id: string, input: { subject: string; message: string }) =>
    request<{ lead: Lead }>(`${base}/leads/${id}/reply`, { method: "POST", body: input }).then((data) => data.lead),
  remove: (id: string) => request<void>(`${base}/leads/${id}`, { method: "DELETE" }),
  file: (id: string, fileId: string) => requestBlob(`${base}/leads/${id}/files/${fileId}`),
};
