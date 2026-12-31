import { request } from "./http.ts";

/** Who must approve a stage before work moves on. */
export type StageApproval = "none" | "team" | "customer";
/** File uploads on a stage: none, allowed, or needed before it can be finished. */
export type StageFiles = "off" | "allowed" | "required";
/** Billing when the stage is done. */
export type StageBilling = "none" | "milestone" | "wip" | "claim";

/** One step of a workflow template. Projects copy these when they start. */
export type WorkflowStage = {
  id: string;
  name: string;
  /** Off = an optional stage that is skipped. */
  enabled: boolean;
  /** Expected working days, or null. */
  days: number | null;
  /** The staff member responsible, or null. */
  ownerUserId: string | null;
  /** The team or department responsible. */
  ownerTeam: string | null;
  tasks: string[];
  approval: StageApproval;
  /** Waits for the earlier stages to finish; off = runs alongside the stage before. */
  waitsForPrevious: boolean;
  files: StageFiles;
  billing: StageBilling;
  /** Only for milestone billing. */
  billPercent: number;
  /** Remind the responsible person this many days before it is due; null = no reminder. */
  remindBeforeDays: number | null;
  remindOverdue: boolean;
};

/** canOpen: false for staff without access to Projects, who can't see a stage given to them. */
export type ProjectPerson = { id: string; fullName: string; canOpen: boolean };
/** Who a stage can be given to: the company's logins, and the team names it uses already. */
export type ProjectPeople = { people: ProjectPerson[]; teams: string[] };
export const NO_PEOPLE: ProjectPeople = { people: [], teams: [] };

export type WorkflowInput = { name: string; description: string | null; stages: WorkflowStage[] };

export type Workflow = WorkflowInput & {
  id: string;
  totalDays: number;
  billPercent: number;
  createdBy: string | null;
  updatedAt: string;
};

export function projectsApi(websiteId: string) {
  const base = `/websites/${websiteId}/projects`;
  const one = (data: { workflow: Workflow }) => data.workflow;
  return {
    people: () => request<ProjectPeople>(`${base}/people`),
    workflows: () => request<{ workflows: Workflow[] }>(`${base}/workflows`).then((data) => data.workflows),
    createWorkflow: (input: WorkflowInput) => request<{ workflow: Workflow }>(`${base}/workflows`, { method: "POST", body: input }).then(one),
    updateWorkflow: (id: string, input: WorkflowInput) =>
      request<{ workflow: Workflow }>(`${base}/workflows/${id}`, { method: "PUT", body: input }).then(one),
    removeWorkflow: (id: string) => request<void>(`${base}/workflows/${id}`, { method: "DELETE" }),
  };
}

export type ProjectsApi = ReturnType<typeof projectsApi>;
