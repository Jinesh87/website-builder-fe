import type { ProjectFilter, ProjectStageStatus, ProjectStatus } from "../../api/project-runs.ts";

type Tone = "good" | "wait" | "late" | "quiet";

export const PROJECT_STATUS: Record<ProjectStatus, { label: string; tone: Tone }> = {
  ACTIVE: { label: "In progress", tone: "wait" },
  ON_HOLD: { label: "On hold", tone: "quiet" },
  COMPLETED: { label: "Completed", tone: "good" },
  CANCELLED: { label: "Cancelled", tone: "quiet" },
};

export const STAGE_STATUS: Record<ProjectStageStatus, { label: string; tone: Tone }> = {
  WAITING: { label: "Not started", tone: "quiet" },
  IN_PROGRESS: { label: "In progress", tone: "wait" },
  AWAITING_APPROVAL: { label: "Waiting for approval", tone: "wait" },
  DONE: { label: "Done", tone: "good" },
};

export const PROJECT_FILTERS: { value: ProjectFilter; label: string }[] = [
  { value: "open", label: "Running and on hold" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "all", label: "All projects" },
];
