import type { ProjectStage } from "../../api/project-runs.ts";
import type { WorkflowStage } from "../../api/projects.ts";

/** What can't change any more on a running project's stage. The server applies the same rules. */
export type StageLock = {
  label: string;
  /** Finished: only unused billing can still be set. */
  done: boolean;
  approval: boolean;
  billing: boolean;
  /** Has files, so files can't be turned off. */
  hasFiles: boolean;
  /** Why it can't be taken out, or null when it can. */
  keep: string | null;
};

/** The lock of a stage in this project, or null when everything can change. */
export function stageLock(stage: ProjectStage, stockStageIds: Set<string>): StageLock | null {
  const started = stage.status !== "WAITING";
  const billed = stage.billedPaise > 0;
  const claims = stage.claimLines.length > 0;
  const hasFiles = stage.attachments.length > 0;
  const keep =
    stage.status === "DONE" ? "Finished stages stay in the project" : billed ? "It has a bill" : claims ? "It has claim lines" : stockStageIds.has(stage.id) ? "Stock was used for it" : hasFiles ? "It has files" : null;
  if (!started && !keep) return null;
  return {
    label: stage.status === "DONE" ? "Done" : started ? "Started" : "",
    done: stage.status === "DONE",
    approval: stage.status === "AWAITING_APPROVAL",
    billing: billed || claims,
    hasFiles,
    keep,
  };
}

export const isStarted = (lock: StageLock | null | undefined) => Boolean(lock?.label);

/** A project's stage as the stage editor's draft. */
export const toDraft = (stage: ProjectStage): WorkflowStage => ({
  id: stage.id,
  name: stage.name,
  enabled: true,
  days: stage.days,
  ownerUserId: stage.owner?.id ?? null,
  ownerTeam: stage.ownerTeam,
  tasks: stage.tasks.map((task) => task.text),
  approval: stage.approval,
  waitsForPrevious: stage.waitsForPrevious,
  files: stage.files,
  billing: stage.billing,
  billPercent: stage.billPercent,
  remindBeforeDays: stage.remindBeforeDays,
  remindOverdue: stage.remindOverdue,
});
