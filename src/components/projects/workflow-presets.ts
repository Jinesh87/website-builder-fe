import type { WorkflowStage } from "../../api/projects.ts";
import { newStage } from "./workflow-draft.ts";

/**
 * Starting points taken from the five sample flows in the requirements. Not tied to any industry:
 * the client renames, adds, removes or turns off any stage.
 */
export type WorkflowPreset = { id: string; name: string; text: string; stages: () => WorkflowStage[] };

const flow = (...names: string[]) => names.map((name) => newStage(name));

export const WORKFLOW_PRESETS: WorkflowPreset[] = [
  { id: "blank", name: "Start empty", text: "Build your own stages from scratch.", stages: () => [newStage("Stage 1")] },
  {
    id: "flow-1",
    name: "Assessment to handover",
    text: "Initial assessment → Planning → Approval → Procurement → Execution → Inspection → Handover",
    stages: () => flow("Initial assessment", "Planning", "Approval", "Procurement", "Execution", "Inspection", "Handover"),
  },
  {
    id: "flow-2",
    name: "Design to installation",
    text: "Requirement confirmation → Design → Approval → Production → Installation → Completion",
    stages: () => flow("Requirement confirmation", "Design", "Approval", "Production", "Installation", "Completion"),
  },
  {
    id: "flow-3",
    name: "Materials to quality check",
    text: "Requirement confirmation → Material selection → Processing → Execution → Quality check → Completion",
    stages: () => flow("Requirement confirmation", "Material selection", "Processing", "Execution", "Quality check", "Completion"),
  },
  {
    id: "flow-4",
    name: "Inspection to customer approval",
    text: "Inspection → Work assignment → Execution → Customer approval → Completion",
    stages: () => flow("Inspection", "Work assignment", "Execution", "Customer approval", "Completion"),
  },
  {
    id: "flow-5",
    name: "Planning to delivery",
    text: "Planning → Task assignment → Execution → Review → Delivery",
    stages: () => flow("Planning", "Task assignment", "Execution", "Review", "Delivery"),
  },
];
