import { request, requestBlob } from "./http.ts";

export type TicketStatus = "OPEN" | "IN_PROGRESS" | "WAITING_ON_CUSTOMER" | "RESOLVED" | "CLOSED";
export type TicketPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";
export type MessageAuthor = "CUSTOMER" | "STAFF" | "SYSTEM";

export type TicketAttachment = { id: string; fileName: string; mimeType: string; sizeBytes: number };

export type TicketMessage = {
  id: string;
  author: MessageAuthor;
  authorName: string;
  body: string;
  /** Internal note: only the company sees it. */
  internal: boolean;
  attachments: TicketAttachment[];
  createdAt: string;
};

export type TicketSummary = {
  id: string;
  reference: string;
  number: number;
  subject: string;
  status: TicketStatus;
  priority: TicketPriority;
  website: { id: string; name: string };
  category: { id: string; name: string } | null;
  customerName: string;
  customerEmail: string;
  assignee: { id: string; fullName: string } | null;
  unread: boolean;
  lastMessageAt: string;
  createdAt: string;
};

export type TicketDetail = TicketSummary & {
  customerPhone: string | null;
  hasAccount: boolean;
  messages: TicketMessage[];
  resolvedAt: string | null;
  closedAt: string | null;
};

export type TicketCounts = Record<TicketStatus, number>;

export type TicketList = { items: TicketSummary[]; total: number; page: number; pageSize: number; counts: TicketCounts };

export type TicketListParams = {
  status?: TicketStatus | "ACTIVE";
  priority?: TicketPriority;
  websiteId?: string;
  assignee?: string;
  search?: string;
  page: number;
  pageSize: number;
};

export type SupportOverview = {
  me: { id: string; isOwner: boolean; assignedOnly: boolean };
  websites: { id: string; name: string; enabled: boolean; ticketPrefix: string }[];
  people: { id: string; fullName: string; isOwner: boolean }[];
  unread: number;
};

export type TicketUpdate = { status?: TicketStatus; priority?: TicketPriority; categoryId?: string | null; assigneeId?: string | null };

export type DeskSettings = { websiteId: string; enabled: boolean; ticketPrefix: string; categories: { id: string; name: string }[] };

export type SavedReply = { id: string; title: string; body: string };

const BASE = "/support";

function query(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value !== undefined && value !== "") search.set(key, String(value));
  return search.toString();
}

type TicketResponse = { ticket: TicketDetail };
type DeskResponse = { desk: DeskSettings };

/** Owner and staff: tickets of all the company's websites. */
export const supportApi = {
  overview: () => request<SupportOverview>(`${BASE}/overview`),
  unread: () => request<{ unread: number }>(`${BASE}/tickets/unread-count`).then((data) => data.unread),
  list: (params: TicketListParams) => request<TicketList>(`${BASE}/tickets?${query(params)}`),
  get: (id: string) => request<TicketResponse>(`${BASE}/tickets/${id}`).then((data) => data.ticket),
  reply: (id: string, input: { body: string; internal: boolean; status?: TicketStatus; files: File[] }) => {
    const form = new FormData();
    form.set("body", input.body);
    form.set("internal", String(input.internal));
    if (input.status) form.set("status", input.status);
    for (const file of input.files) form.append("files", file);
    return request<TicketResponse>(`${BASE}/tickets/${id}/messages`, { method: "POST", body: form }).then((data) => data.ticket);
  },
  update: (id: string, input: TicketUpdate) =>
    request<TicketResponse>(`${BASE}/tickets/${id}`, { method: "PATCH", body: input }).then((data) => data.ticket),
  /** Fetched with the session (and its refresh), so links never hit an expired token. */
  file: (ticketId: string, fileId: string) => requestBlob(`${BASE}/tickets/${ticketId}/files/${fileId}`),

  desk: (websiteId: string) => request<DeskResponse>(`${BASE}/websites/${websiteId}/desk`).then((data) => data.desk),
  saveDesk: (websiteId: string, input: { enabled: boolean; ticketPrefix: string }) =>
    request<DeskResponse>(`${BASE}/websites/${websiteId}/desk`, { method: "PUT", body: input }).then((data) => data.desk),
  addCategory: (websiteId: string, name: string) =>
    request<DeskResponse>(`${BASE}/websites/${websiteId}/categories`, { method: "POST", body: { name } }).then((data) => data.desk),
  renameCategory: (websiteId: string, categoryId: string, name: string) =>
    request<DeskResponse>(`${BASE}/websites/${websiteId}/categories/${categoryId}`, { method: "PATCH", body: { name } }).then(
      (data) => data.desk,
    ),
  removeCategory: (websiteId: string, categoryId: string) =>
    request<DeskResponse>(`${BASE}/websites/${websiteId}/categories/${categoryId}`, { method: "DELETE" }).then((data) => data.desk),

  savedReplies: () => request<{ replies: SavedReply[] }>(`${BASE}/saved-replies`).then((data) => data.replies),
  addSavedReply: (input: { title: string; body: string }) =>
    request<{ reply: SavedReply }>(`${BASE}/saved-replies`, { method: "POST", body: input }).then((data) => data.reply),
  updateSavedReply: (id: string, input: { title: string; body: string }) =>
    request<{ reply: SavedReply }>(`${BASE}/saved-replies/${id}`, { method: "PUT", body: input }).then((data) => data.reply),
  removeSavedReply: (id: string) => request<void>(`${BASE}/saved-replies/${id}`, { method: "DELETE" }),
};
