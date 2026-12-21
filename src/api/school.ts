import { request } from "./http.ts";

/** School template (School Admissions): Shop → Admissions, Campus visits, Classes, seats & fees, Downloads, News & events, Admission letter. */
export type SchoolImage = { mediaId: string | null; url: string };
/** Fees in rupees. */
export type SchoolClass = { name: string; seats: number; applicationFee: number; registrationFee: number; admissionFee: number };
export type SchoolDownload = { title: string; category: string; mediaId: string | null; url: string; size: string };
/** `date` is YYYY-MM-DD. */
export type SchoolNews = { title: string; category: string; date: string; text: string; image: SchoolImage };
export type SchoolLetter = { prefix: string; address: string; yearStarts: string; orientation: string; note: string; signatory: string; role: string };
export type SchoolContent = { classes: SchoolClass[]; downloads: SchoolDownload[]; news: SchoolNews[]; letter: SchoolLetter };

export type SchoolRecordKind = "APPLICATION" | "VISIT";
export type SchoolDocument = {
  label: string;
  status: "VERIFIED" | "REQUESTED" | "RECEIVED" | "MISSING";
  note: string;
  file: { id: string; name: string } | null;
};
export type SchoolMessage = { id: string; fromSchool: boolean; kind: "MESSAGE" | "UPDATE"; body: string; unread: boolean; createdAt: string };
export type SchoolRecord = {
  id: string;
  enquiryId: string;
  kind: SchoolRecordKind;
  /** ENQ-12, the number the parent has. */
  reference: string;
  stage: string;
  name: string;
  parents: string;
  address: string;
  email: string | null;
  phone: string | null;
  className: string;
  year: string;
  visitType: string;
  visitDate: string | null;
  visitTime: string | null;
  admissionNumber: string | null;
  sentAt: string;
  documents: SchoolDocument[];
  fees: { name: string; className: string; amountPaise: number; paidAt: string; orderNumber: number }[];
  messages: SchoolMessage[];
};
export type SchoolRecordUpdate = {
  stage?: string;
  visitDate?: string;
  visitTime?: string;
  document?: { label: string; status: "VERIFIED" | "REQUESTED" | "RECEIVED"; note?: string };
  note?: string;
};
/** `emailed`: the parent also got this by email. */
export type SchoolSaved = { record: SchoolRecord; emailed: boolean };
type ContentReply = { content: SchoolContent; taken: Record<string, number> };

export const SCHOOL_STAGES: Record<SchoolRecordKind, { value: string; label: string }[]> = {
  APPLICATION: [
    { value: "SUBMITTED", label: "Application submitted" },
    { value: "REVIEW", label: "Documents & review" },
    { value: "VERIFIED", label: "Verification complete" },
    { value: "APPROVED", label: "Admission approved" },
    { value: "CONFIRMED", label: "Admission confirmed" },
    { value: "REJECTED", label: "Not admitted" },
  ],
  VISIT: [
    { value: "REQUESTED", label: "Requested" },
    { value: "CONFIRMED", label: "Confirmed" },
    { value: "DONE", label: "Completed" },
    { value: "CANCELLED", label: "Cancelled" },
  ],
};

export function schoolApi(websiteId: string) {
  const base = `/websites/${websiteId}/school`;
  return {
    content: () => request<ContentReply>(`${base}/content`),
    save: (patch: Partial<SchoolContent>) => request<ContentReply>(`${base}/content`, { method: "PATCH", body: patch }),
    records: (kind: SchoolRecordKind) => request<{ records: SchoolRecord[] }>(`${base}/records?kind=${kind}`).then((data) => data.records),
    /** Opening a record marks the parent's messages as read. */
    record: (id: string) => request<{ record: SchoolRecord }>(`${base}/records/${id}`).then((data) => data.record),
    update: (id: string, patch: SchoolRecordUpdate) => request<SchoolSaved>(`${base}/records/${id}`, { method: "PATCH", body: patch }),
    message: (id: string, body: string) => request<SchoolSaved>(`${base}/records/${id}/messages`, { method: "POST", body: { body } }),
  };
}
