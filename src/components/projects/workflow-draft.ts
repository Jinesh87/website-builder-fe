import type { StageApproval, StageBilling, StageFiles, WorkflowStage } from "../../api/projects.ts";

export const APPROVALS: { value: StageApproval; label: string }[] = [
  { value: "none", label: "Not needed" },
  { value: "team", label: "Your team" },
  { value: "customer", label: "The customer" },
];

export const FILES: { value: StageFiles; label: string }[] = [
  { value: "allowed", label: "Allowed" },
  { value: "required", label: "Required" },
  { value: "off", label: "Off" },
];

export const BILLING: { value: StageBilling; label: string }[] = [
  { value: "none", label: "None" },
  { value: "milestone", label: "Milestone (% when done)" },
  { value: "wip", label: "WIP (% of work done)" },
  { value: "claim", label: "Claim sheet" },
];

export const REMINDERS: { value: string; label: string }[] = [
  { value: "", label: "None" },
  { value: "0", label: "On the due day" },
  { value: "1", label: "1 day before" },
  { value: "2", label: "2 days before" },
  { value: "3", label: "3 days before" },
  { value: "7", label: "1 week before" },
];

const newId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `s${Date.now()}${Math.random()}`);

export function newStage(name = "", more: Partial<WorkflowStage> = {}): WorkflowStage {
  return {
    id: newId(),
    name,
    enabled: true,
    days: null,
    ownerUserId: null,
    ownerTeam: null,
    tasks: [],
    approval: "none",
    waitsForPrevious: true,
    files: "allowed",
    billing: "none",
    billPercent: 0,
    remindBeforeDays: 1,
    remindOverdue: true,
    ...more,
  };
}

/** Fresh ids, so a copy doesn't share stage ids with the original. */
export const copyStages = (stages: WorkflowStage[]) => stages.map((stage) => ({ ...stage, id: newId(), tasks: [...stage.tasks] }));

export function moveStage(stages: WorkflowStage[], from: number, to: number): WorkflowStage[] {
  if (from === to || to < 0 || to >= stages.length) return stages;
  const next = [...stages];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

/** Index of the first stage that is on: it always waits (nothing runs before it). */
export const firstOn = (stages: WorkflowStage[]) => stages.findIndex((stage) => stage.enabled);

export const billTotal = (stages: WorkflowStage[]) =>
  stages.reduce((sum, stage) => sum + (stage.enabled && (stage.billing === "milestone" || stage.billing === "wip") ? stage.billPercent || 0 : 0), 0);

/** Same as the server: a stage that doesn't wait runs with the one before; turned-off stages don't count. */
export function plannedDays(stages: WorkflowStage[]): number {
  const blocks: number[] = [];
  for (const stage of stages.filter((item) => item.enabled)) {
    const days = stage.days ?? 0;
    if (!stage.waitsForPrevious && blocks.length) blocks[blocks.length - 1] = Math.max(blocks[blocks.length - 1], days);
    else blocks.push(days);
  }
  return blocks.reduce((sum, days) => sum + days, 0);
}

/** What's wrong before saving, or null. */
export function draftProblem(name: string, stages: WorkflowStage[]): string | null {
  return name.trim() ? stagesProblem(stages) : "Give the workflow a name.";
}

/** What's wrong with the stages, in a template or a project, or null. */
export function stagesProblem(stages: WorkflowStage[]): string | null {
  if (!stages.length) return "Add at least one stage.";
  if (!stages.some((stage) => stage.enabled)) return "Turn on at least one stage.";
  if (stages.some((stage) => !stage.name.trim())) return "Give every stage a name.";
  const names = stages.map((stage) => stage.name.trim().toLowerCase());
  if (new Set(names).size !== names.length) return "Two stages have the same name.";
  if (billTotal(stages) > 100) return `The stage bills add up to ${billTotal(stages)}% of the price. They can't be more than 100%.`;
  return null;
}

export const daysText = (days: number) => (days === 1 ? "1 day" : `${days} days`);
