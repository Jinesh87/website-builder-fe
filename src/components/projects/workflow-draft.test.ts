import { describe, expect, it } from "vitest";
import { billTotal, copyStages, draftProblem, firstOn, moveStage, newStage, plannedDays } from "./workflow-draft.ts";
import { WORKFLOW_PRESETS } from "./workflow-presets.ts";

describe("workflow draft", () => {
  it("moves a stage", () => {
    const moved = moveStage([newStage("A"), newStage("B"), newStage("C")], 1, 0);
    expect(moved.map((stage) => stage.name)).toEqual(["B", "A", "C"]);
  });

  it("counts parallel stages once and skips turned-off ones, like the server", () => {
    const stages = [newStage("A", { days: 3 }), newStage("B", { days: 5, waitsForPrevious: false }), newStage("C", { days: 2 }), newStage("D", { days: 9, enabled: false })];
    expect(plannedDays(stages)).toBe(7);
    expect(firstOn([newStage("A", { enabled: false }), newStage("B")])).toBe(1);
  });

  it("bills only milestone and WIP stages that are on", () => {
    expect(billTotal([newStage("A", { billing: "milestone", billPercent: 30 }), newStage("B", { billing: "claim", billPercent: 50 }), newStage("C", { enabled: false, billing: "milestone", billPercent: 40 })])).toBe(30);
  });

  it("explains what to fix before saving", () => {
    expect(draftProblem("", [newStage("A")])).toMatch(/name/);
    expect(draftProblem("X", [newStage("A"), newStage("a")])).toMatch(/same name/);
    expect(draftProblem("X", [newStage("A", { enabled: false })])).toMatch(/Turn on/);
    expect(draftProblem("X", [newStage("A", { billing: "milestone", billPercent: 70 }), newStage("B", { billing: "milestone", billPercent: 40 })])).toMatch(/110%/);
    expect(draftProblem("X", [newStage("A")])).toBeNull();
  });

  it("copies with new stage ids, and every example is valid", () => {
    const stages = [newStage("A")];
    expect(copyStages(stages)[0].id).not.toBe(stages[0].id);
    for (const preset of WORKFLOW_PRESETS) expect(draftProblem(preset.name, preset.stages())).toBeNull();
  });
});
