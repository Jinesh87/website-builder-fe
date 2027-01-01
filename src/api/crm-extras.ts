import type { Lead, LeadDetail, LeadSource, LeadStage } from "./crm.ts";
import { request } from "./http.ts";

/** A customer that looks like the lead (same phone or email): saved in Accounts, or a website shopper. */
export type CustomerMatch = { partyId: string | null; shopCustomerId: string | null; name: string; phone: string | null; email: string | null; onWebsite: boolean };
export type CustomerChoice = { partyId?: string | null; shopCustomerId?: string | null };

export type ReportPerson = { id: string | null; name: string; leads: number; open: number; won: number; lost: number; overdue: number };
export type CrmReport = {
  from: string;
  to: string;
  byMonth: boolean;
  totals: { leads: number; open: number; won: number; lost: number; spam: number; converted: number; quotations: number; winRate: number | null };
  byStage: { stage: LeadStage; count: number }[];
  bySource: { source: LeadSource; count: number; won: number }[];
  lostReasons: { reason: string; count: number }[];
  people: ReportPerson[];
  trend: { bucket: string; count: number }[];
};

const base = "/crm";

/** CRM phase 3: converting leads to customers, staff files and reports. */
export const crmExtrasApi = {
  customerMatches: (leadId: string) => request<{ matches: CustomerMatch[] }>(`${base}/leads/${leadId}/customer-matches`).then((data) => data.matches),
  convert: (leadId: string, choice: CustomerChoice) =>
    request<{ lead: Lead }>(`${base}/leads/${leadId}/customer`, { method: "POST", body: choice }).then((data) => data.lead),
  addFiles: (leadId: string, files: File[], label?: string) => {
    const form = new FormData();
    for (const file of files) form.append("files", file);
    if (label?.trim()) form.append("label", label.trim());
    return request<LeadDetail>(`${base}/leads/${leadId}/files`, { method: "POST", body: form });
  },
  removeFile: (leadId: string, fileId: string) => request<void>(`${base}/leads/${leadId}/files/${fileId}`, { method: "DELETE" }),
  report: (query: { from?: string; to?: string; websiteId?: string }) => {
    const params = new URLSearchParams(Object.entries(query).filter((entry): entry is [string, string] => Boolean(entry[1])));
    return request<CrmReport>(`${base}/reports?${params.toString()}`);
  },
};
