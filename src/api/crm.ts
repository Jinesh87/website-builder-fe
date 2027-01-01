import { request, requestBlob } from "./http.ts";

export type LeadStage = "NEW" | "CONTACTED" | "QUALIFIED" | "PROPOSAL_SENT" | "NEGOTIATION" | "WON" | "LOST" | "ON_HOLD" | "SPAM";
export type LeadSource = "WEBSITE" | "WHATSAPP" | "PHONE" | "EMAIL" | "SOCIAL_MEDIA" | "MANUAL";
export type LeadOrigin = "CONTACT_FORM" | "QUOTE_REQUEST" | "PRICE_REQUEST" | "MANUAL" | "WHATSAPP";
export type LeadPriority = "HIGH" | "MEDIUM" | "LOW";
export type CrmRole = "ADMIN" | "MANAGER" | "STAFF";
export type LoggedKind = "NOTE" | "CALL" | "MEETING" | "EMAIL_LOGGED" | "WHATSAPP_LOGGED";
export type LeadSort = "newest" | "oldest" | "updated" | "priority" | "name";

export type LeadPerson = { id: string; fullName: string };

/** A planned next step on a lead. */
export type FollowUp = {
  id: string;
  leadId: string;
  dueAt: string;
  note: string;
  assignee: LeadPerson | null;
  createdBy: LeadPerson | null;
  doneAt: string | null;
  outcome: string | null;
  overdue: boolean;
};

export type FollowUpWithLead = FollowUp & {
  lead: { id: string; referenceId: string; name: string; company: string | null; stage: LeadStage; phone: string | null };
};

export type FollowUpFilter = "OVERDUE" | "TODAY" | "NONE";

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
  team: { id: string; name: string } | null;
  createdBy: LeadPerson | null;
  lostReason: string | null;
  read: boolean;
  createdAt: string;
  updatedAt: string;
  stageChangedAt: string | null;
  nextFollowUp: FollowUp | null;
  /** The Accounts customer it became, if converted. */
  customer: { id: string; name: string } | null;
};

export type LeadActivity = {
  id: string;
  kind: string;
  body: string | null;
  meta: Record<string, unknown> | null;
  actorName: string | null;
  createdAt: string;
};

export type LeadFile = {
  id: string;
  label: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  addedAt: string;
  /** Staff who added it; null = the visitor sent it with the form. */
  addedBy: LeadPerson | null;
};
export type LeadQuotation = { id: string; number: string; status: string; totalPaise: number; createdAt: string };
export type LeadDetail = { lead: Lead; activity: LeadActivity[]; files: LeadFile[]; followUps: FollowUp[]; quotations: LeadQuotation[] };

export type LeadFilter = {
  search?: string;
  stage?: LeadStage | "ALL" | "OPEN";
  source?: LeadSource;
  origin?: LeadOrigin;
  priority?: LeadPriority;
  tag?: string;
  followUp?: FollowUpFilter;
  owner?: string;
  /** A team's id, or "none". */
  team?: string;
  websiteId?: string;
  from?: string;
  to?: string;
  sort?: LeadSort;
  page?: number;
  pageSize?: number;
};

export type LeadPage = {
  items: Lead[];
  total: number;
  page: number;
  pageSize: number;
  counts: Record<LeadStage | "ALL", number>;
  followUps: { overdue: number; today: number };
};

export type LeadBoard = { columns: { stage: LeadStage; total: number; items: Lead[] }[] };

export type FollowUpInput = { dueAt: string; note: string; assigneeId?: string | null };
export type FollowUpUpdate = Partial<FollowUpInput> & { done?: boolean; outcome?: string | null };

export type CrmMeta = {
  role: CrmRole;
  me: LeadPerson;
  people: (LeadPerson & { role: CrmRole })[];
  websites: { id: string; name: string }[];
  tags: string[];
  teams: CrmTeam[];
};

export type CrmTeam = { id: string; name: string; memberIds: string[] };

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
  teamId?: string | null;
};

export type LeadUpdate = Partial<Omit<LeadInput, "websiteId" | "ownerId" | "teamId" | "message">> & { stage?: LeadStage; lostReason?: string | null; read?: boolean };

const base = "/crm";

function queryOf(values: Record<string, unknown>): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) if (value !== undefined && value !== "") query.set(key, String(value));
  return query.toString();
}

export const crmApi = {
  meta: () => request<CrmMeta>(`${base}/meta`),
  list: (filter: LeadFilter) => request<LeadPage>(`${base}/leads?${queryOf(filter)}`),
  /** Kanban: the stage, page and page size of the filter are ignored. */
  board: (filter: LeadFilter) => {
    const { stage: _stage, page: _page, pageSize: _size, ...rest } = filter;
    return request<LeadBoard>(`${base}/board?${queryOf(rest)}`);
  },
  get: (id: string) => request<LeadDetail>(`${base}/leads/${id}`),
  create: (input: LeadInput) => request<{ lead: Lead }>(`${base}/leads`, { method: "POST", body: input }).then((data) => data.lead),
  update: (id: string, input: LeadUpdate) => request<{ lead: Lead }>(`${base}/leads/${id}`, { method: "PATCH", body: input }).then((data) => data.lead),
  assign: (id: string, ownerId: string | null) => request<{ lead: Lead }>(`${base}/leads/${id}/assign`, { method: "POST", body: { ownerId } }).then((data) => data.lead),
  setTeam: (id: string, teamId: string | null) => request<{ lead: Lead }>(`${base}/leads/${id}/team`, { method: "POST", body: { teamId } }).then((data) => data.lead),
  take: (id: string) => request<{ lead: Lead }>(`${base}/leads/${id}/take`, { method: "POST" }).then((data) => data.lead),
  createTeam: (input: { name: string; memberIds: string[] }) => request<{ team: CrmTeam }>(`${base}/teams`, { method: "POST", body: input }).then((data) => data.team),
  updateTeam: (id: string, input: { name: string; memberIds: string[] }) =>
    request<{ team: CrmTeam }>(`${base}/teams/${id}`, { method: "PUT", body: input }).then((data) => data.team),
  removeTeam: (id: string) => request<void>(`${base}/teams/${id}`, { method: "DELETE" }),
  log: (id: string, input: { kind: LoggedKind; body: string }) =>
    request<{ lead: Lead }>(`${base}/leads/${id}/activity`, { method: "POST", body: input }).then((data) => data.lead),
  reply: (id: string, input: { subject: string; message: string }) =>
    request<{ lead: Lead }>(`${base}/leads/${id}/reply`, { method: "POST", body: input }).then((data) => data.lead),
  remove: (id: string) => request<void>(`${base}/leads/${id}`, { method: "DELETE" }),
  addFollowUp: (leadId: string, input: FollowUpInput) =>
    request<{ followUp: FollowUp }>(`${base}/leads/${leadId}/follow-ups`, { method: "POST", body: input }).then((data) => data.followUp),
  updateFollowUp: (id: string, input: FollowUpUpdate) =>
    request<{ followUp: FollowUp }>(`${base}/follow-ups/${id}`, { method: "PATCH", body: input }).then((data) => data.followUp),
  removeFollowUp: (id: string) => request<void>(`${base}/follow-ups/${id}`, { method: "DELETE" }),
  /** Calendar: India days, inclusive. */
  followUpsInRange: (from: string, to: string, assignee?: string) =>
    request<{ items: FollowUpWithLead[] }>(`${base}/follow-ups?${queryOf({ from, to, assignee })}`).then((data) => data.items),
  file: (id: string, fileId: string) => requestBlob(`${base}/leads/${id}/files/${fileId}`),
};
