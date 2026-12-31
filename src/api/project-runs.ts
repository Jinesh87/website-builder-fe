import { queryString } from "./accounts-books.ts";
import { request } from "./http.ts";
import type { StageApproval, StageBilling, StageFiles, WorkflowStage } from "./projects.ts";

export type ProjectStatus = "ACTIVE" | "ON_HOLD" | "COMPLETED" | "CANCELLED";
export type ProjectStageStatus = "WAITING" | "IN_PROGRESS" | "AWAITING_APPROVAL" | "DONE";
export type ProjectFilter = "open" | "completed" | "cancelled" | "all";

export type StageTask = { id: string; text: string; done: boolean };
export type ClaimLine = { id: string; description: string; quantity: number; unit: string | null; ratePaise: number; gstPercent: number; invoiced: boolean };
export type ClaimInput = Omit<ClaimLine, "id" | "invoiced">;

/** The project's quotation, bills and purchases from Accounts. */
export type ProjectStockLine = { id: string; stageId: string | null; stageName: string | null; productName: string; variantName: string; unit: string | null; quantity: number; costPaise: number | null; note: string | null; date: string };
export type StockChoice = { variantId: string; productName: string; variantName: string; unit: string | null; inStock: number; costPaise: number | null };

export type ProjectRecords = {
  accountsOn: boolean;
  shopOn: boolean;
  stock: ProjectStockLine[];
  quotation: { id: string; label: string; totalPaise: number } | null;
  invoices: { id: string; number: string; kind: string; stageId: string | null; stageName: string | null; totalPaise: number; duePaise: number; status: "paid" | "partial" | "unpaid" | "cancelled"; date: string }[];
  purchases: { id: string; label: string; supplierName: string; totalPaise: number; date: string }[];
  totals: { billedPaise: number; receivedPaise: number; duePaise: number; costPaise: number; stockCostPaise: number };
};
/** An accepted quotation or a confirmed shop order that has no project yet. */
export type SourceChoice = { id: string; label: string; customerName: string; totalPaise: number };
export type PurchaseChoice = { id: string; label: string; supplierName: string; totalPaise: number; date: string };

export type StageAttachment = { mediaId: string; name: string; url: string; addedAt: string };

export type ProjectStage = {
  id: string;
  name: string;
  owner: { id: string; fullName: string } | null;
  ownerTeam: string | null;
  days: number | null;
  approval: StageApproval;
  waitsForPrevious: boolean;
  files: StageFiles;
  billing: StageBilling;
  billPercent: number;
  billPaise: number | null;
  remindBeforeDays: number | null;
  remindOverdue: boolean;
  tasks: StageTask[];
  attachments: StageAttachment[];
  status: ProjectStageStatus;
  startedAt: string | null;
  dueOn: string | null;
  expectedEnd: string;
  overdue: boolean;
  doneAt: string | null;
  approvedBy: string | null;
  note: string | null;
  progressPercent: number;
  claimLines: ClaimLine[];
  billedPaise: number;
};

export type ProjectRow = {
  id: string;
  code: string;
  name: string;
  customerName: string | null;
  workflowName: string;
  status: ProjectStatus;
  progress: number;
  current: string[];
  responsible: string[];
  expectedFinish: string;
  overdue: boolean;
};

export type ProjectDetails = {
  name: string;
  customerName: string | null;
  customerPhone: string | null;
  customerEmail: string | null;
  scope: string | null;
  valuePaise: number | null;
  /** What the job may cost. */
  budgetPaise: number | null;
  /** The day it has to be finished. */
  deadline: string | null;
};

export type Project = ProjectRow &
  ProjectDetails & { workflowId: string | null; startDate: string; completedAt: string | null; nextAction: string; readyToClose: boolean; closedBy: string | null; stages: ProjectStage[]; accounts: ProjectRecords };

export type ProjectCreate = ProjectDetails & { workflowId: string; stages: WorkflowStage[]; startDate: string; quotationId?: string | null; orderId?: string | null };
export type StageChange = { ownerUserId?: string | null; ownerTeam?: string | null; days?: number | null; dueOn?: string | null; note?: string | null; progressPercent?: number };

export function projectRunsApi(websiteId: string) {
  const root = `/websites/${websiteId}/projects`;
  const base = `${root}/list`;
  const one = (data: { project: Project }) => data.project;
  const stage = (projectId: string, stageId: string) => `${base}/${projectId}/stages/${stageId}`;
  const post = (path: string, body?: unknown) => request<{ project: Project }>(path, { method: "POST", body: body ?? {} }).then(one);
  return {
    list: (query: { search?: string; filter?: ProjectFilter; page?: number }) =>
      request<{ projects: ProjectRow[]; page: number; pageSize: number; total: number }>(`${base}${queryString(query)}`),
    get: (id: string) => request<{ project: Project }>(`${base}/${id}`).then(one),
    create: (input: ProjectCreate) => post(base, input),
    update: (id: string, input: ProjectDetails) => request<{ project: Project }>(`${base}/${id}`, { method: "PUT", body: input }).then(one),
    setStatus: (id: string, status: "ACTIVE" | "ON_HOLD" | "CANCELLED") => post(`${base}/${id}/status`, { status }),
    remove: (id: string) => request<void>(`${base}/${id}`, { method: "DELETE" }),

    /** This project's own stages: added, removed, reordered or changed. */
    setStages: (id: string, input: { knownIds: string[]; stages: WorkflowStage[] }) => request<{ project: Project }>(`${base}/${id}/stages`, { method: "PUT", body: input }).then(one),
    /** The final approval, once every stage is done. */
    close: (id: string) => post(`${base}/${id}/close`),
    changeStage: (id: string, stageId: string, change: StageChange) =>
      request<{ project: Project }>(stage(id, stageId), { method: "PATCH", body: change }).then(one),
    addTask: (id: string, stageId: string, text: string) => post(`${stage(id, stageId)}/tasks`, { text }),
    setTask: (id: string, stageId: string, taskId: string, done: boolean) =>
      request<{ project: Project }>(`${stage(id, stageId)}/tasks/${taskId}`, { method: "PATCH", body: { done } }).then(one),
    removeTask: (id: string, stageId: string, taskId: string) =>
      request<{ project: Project }>(`${stage(id, stageId)}/tasks/${taskId}`, { method: "DELETE" }).then(one),
    attach: (id: string, stageId: string, mediaId: string) => post(`${stage(id, stageId)}/files`, { mediaId }),
    /** Straight to the stage, for staff (they have no media library). */
    upload: (id: string, stageId: string, file: File) => {
      const form = new FormData();
      form.set("file", file);
      return request<{ project: Project }>(`${stage(id, stageId)}/upload`, { method: "POST", body: form }).then(one);
    },
    detach: (id: string, stageId: string, mediaId: string) =>
      request<{ project: Project }>(`${stage(id, stageId)}/files/${mediaId}`, { method: "DELETE" }).then(one),
    complete: (id: string, stageId: string) => post(`${stage(id, stageId)}/complete`),
    approve: (id: string, stageId: string) => post(`${stage(id, stageId)}/approve`),
    sendBack: (id: string, stageId: string, note: string | null) => post(`${stage(id, stageId)}/send-back`, { note }),

    // Accounts side.
    quotations: () => request<{ quotations: SourceChoice[] }>(`${root}/quotations`).then((data) => data.quotations),
    orders: (order?: string) => request<{ orders: SourceChoice[] }>(`${root}/orders${queryString({ order })}`).then((data) => data.orders),
    purchases: (search?: string) => request<{ purchases: PurchaseChoice[] }>(`${root}/purchases${queryString({ search })}`).then((data) => data.purchases),
    addPurchase: (id: string, purchaseId: string) => post(`${base}/${id}/purchases`, { purchaseId }),
    removePurchase: (id: string, purchaseId: string) =>
      request<{ project: Project }>(`${base}/${id}/purchases/${purchaseId}`, { method: "DELETE" }).then(one),
    stockItems: (search?: string) => request<{ items: StockChoice[] }>(`${root}/stock-items${queryString({ search })}`).then((data) => data.items),
    takeStock: (id: string, input: { variantId: string; quantity: number; stageId?: string | null; note?: string | null }) => post(`${base}/${id}/stock`, input),
    returnStock: (id: string, itemId: string, quantity: number) => post(`${base}/${id}/stock/${itemId}/return`, { quantity }),
    bill: (id: string, stageId: string) => post(`${stage(id, stageId)}/bill`),
    addClaim: (id: string, stageId: string, line: ClaimInput) => post(`${stage(id, stageId)}/claims`, line),
    removeClaim: (id: string, stageId: string, lineId: string) =>
      request<{ project: Project }>(`${stage(id, stageId)}/claims/${lineId}`, { method: "DELETE" }).then(one),
  };
}

export type ProjectRunsApi = ReturnType<typeof projectRunsApi>;
