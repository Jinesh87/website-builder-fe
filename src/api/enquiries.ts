import { request, requestBlob } from "./http.ts";

export type EnquiryStatus = "NEW" | "IN_PROGRESS" | "RESOLVED" | "SPAM";
export type EnquiryEmailStatus = "PENDING" | "SENT" | "FAILED" | "SKIPPED";
export type EnquiryActivityKind = "NOTE" | "REPLY_SENT" | "STATUS_CHANGED" | "EMAIL_SENT" | "EMAIL_NOT_SENT";

export type Enquiry = {
  id: string;
  enquiryNumber?: number;
  referenceId?: string;
  name: string;
  /** Null when a website form has no email field; such enquiries can't be replied to by email. */
  email: string | null;
  phone: string | null;
  subject: string;
  message: string;
  /** Website enquiries from a customized form: every answer, in form order. */
  fields?: { label: string; value: string }[];
  status: EnquiryStatus;
  /** False until someone opens it. */
  read: boolean;
  emailStatus: EnquiryEmailStatus;
  emailError: string | null;
  createdAt: string;
};

export type EnquiryActivity = {
  id: string;
  kind: EnquiryActivityKind;
  body: string | null;
  actorName: string | null;
  createdAt: string;
};

/** A file the visitor sent with a website form; `label` is the form field, e.g. "Bill of Quantities (BOQ)". */
export type EnquiryAttachment = { id: string; label: string; fileName: string; mimeType: string; sizeBytes: number };

export type EnquiryDetail = {
  enquiry: Enquiry;
  /** Newest first. */
  activity: EnquiryActivity[];
  /** Website enquiries only. */
  attachments?: EnquiryAttachment[];
};

export type EnquiryListParams = {
  search?: string;
  /** Omit for every enquiry except spam. */
  status?: EnquiryStatus;
  page?: number;
  pageSize?: number;
};

/** ALL excludes spam. */
export type EnquiryCounts = Record<EnquiryStatus | "ALL", number>;

export type EnquiryList = {
  items: Enquiry[];
  total: number;
  page: number;
  pageSize: number;
  counts: EnquiryCounts;
};

export type EnquiryUpdate = { status?: EnquiryStatus; read?: boolean };

export type EnquiryReply = { subject: string; message: string };

function toQuery(params: EnquiryListParams): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  const text = query.toString();
  return text ? `?${text}` : "";
}

type EnquiryResponse = { enquiry: Enquiry };

/** The same enquiry inbox endpoints, for the platform's own contact page or for one client website. */
export function enquiriesApi(base: string) {
  return {
    list: (params: EnquiryListParams) => request<EnquiryList>(`${base}${toQuery(params)}`),

    summary: () => request<{ newCount: number }>(`${base}/summary`),

    get: (id: string) => request<EnquiryDetail>(`${base}/${id}`),

    /** An attached file (website enquiries). */
    file: (id: string, fileId: string) => requestBlob(`${base}/${id}/files/${fileId}`),

    update: (id: string, changes: EnquiryUpdate) =>
      request<EnquiryResponse>(`${base}/${id}`, { method: "PATCH", body: changes }).then((data) => data.enquiry),

    addNote: (id: string, body: string) =>
      request<{ activity: EnquiryActivity }>(`${base}/${id}/notes`, { method: "POST", body: { body } }).then((data) => data.activity),

    /** Emails the customer; a New enquiry moves to In progress. */
    reply: (id: string, reply: EnquiryReply) =>
      request<EnquiryResponse>(`${base}/${id}/reply`, { method: "POST", body: reply }).then((data) => data.enquiry),

    resendEmail: (id: string) => request<EnquiryResponse>(`${base}/${id}/resend-email`, { method: "POST" }).then((data) => data.enquiry),

    remove: (id: string) => request<void>(`${base}/${id}`, { method: "DELETE" }),
  };
}

export type EnquiriesApi = ReturnType<typeof enquiriesApi>;

/** New enquiries across the user's websites: the total, and per website id. */
export type WebsiteEnquiryCounts = { total: number; byWebsite: Record<string, number> };

export const websiteEnquiryCountsApi = () => request<WebsiteEnquiryCounts>("/website-enquiries/summary");

/** Messages from a client website's contact forms. */
export function websiteEnquiriesApi(websiteId: string): EnquiriesApi {
  return enquiriesApi(`/websites/${websiteId}/enquiries`);
}
