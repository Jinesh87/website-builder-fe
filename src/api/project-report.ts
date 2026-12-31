import { queryString } from "./accounts-books.ts";
import { request, requestBlob } from "./http.ts";
import type { ProjectStatus } from "./project-runs.ts";

export type ReportShow = "all" | "open" | "completed";
export type ReportQuery = { show: ReportShow; from: string; to: string };
/** costPaise: purchases and stock used. profitPaise: billed less costs. */
export type ReportMoney = { billedPaise: number; receivedPaise: number; duePaise: number; costPaise: number; profitPaise: number };

export type ReportProject = {
  id: string;
  code: string;
  name: string;
  customerName: string | null;
  status: ProjectStatus;
  progress: number;
  current: string[];
  responsible: string[];
  startDate: string;
  finish: string;
  deadline: string | null;
  late: boolean;
  valuePaise: number | null;
  budgetPaise: number | null;
  money: ReportMoney | null;
};

export type ProjectReport = {
  counts: { total: number; running: number; onHold: number; completed: number; late: number };
  /** Null for staff who can't see the money. */
  money: (ReportMoney & { valuePaise: number }) | null;
  projects: ReportProject[];
  lateStages: { projectId: string; code: string; projectName: string; stage: string; who: string | null; dueOn: string; daysLate: number }[];
  people: { who: string; working: number; late: number; waiting: number; done: number; doneLate: number }[];
};

export function projectReportApi(websiteId: string) {
  const base = `/websites/${websiteId}/projects/report`;
  const search = ({ show, from, to }: ReportQuery) => queryString({ show, from: from || undefined, to: to || undefined });
  return {
    report: (query: ReportQuery) => request<{ report: ProjectReport }>(`${base}${search(query)}`).then((data) => data.report),
    file: (query: ReportQuery, format: "pdf" | "csv") => requestBlob(`${base}/file/${format}${search(query)}`),
  };
}
