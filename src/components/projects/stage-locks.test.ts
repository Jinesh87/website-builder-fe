import { describe, expect, it } from "vitest";
import type { ProjectStage } from "../../api/project-runs.ts";
import { isStarted, stageLock, toDraft } from "./stage-locks.ts";

const stage = (more: Partial<ProjectStage> = {}): ProjectStage => ({
  id: "a", name: "Design", owner: { id: "u1", fullName: "Anu" }, ownerTeam: null, days: 3, approval: "none", waitsForPrevious: true, files: "allowed", billing: "none", billPercent: 0, billPaise: null,
  remindBeforeDays: 1, remindOverdue: true, tasks: [{ id: "t1", text: "Draw", done: true }], attachments: [], status: "WAITING", startedAt: null, dueOn: null, expectedEnd: "2026-12-30", overdue: false, doneAt: null,
  approvedBy: null, note: null, progressPercent: 0, claimLines: [], billedPaise: 0, ...more,
});
const none = new Set<string>();

describe("stage locks", () => {
  it("lets a waiting stage change and go", () => expect(stageLock(stage(), none)).toBeNull());

  it("keeps started stages in place, and lets an empty one go", () => {
    const lock = stageLock(stage({ status: "IN_PROGRESS" }), none);
    expect(isStarted(lock)).toBe(true);
    expect(lock?.keep).toBeNull();
  });

  it("keeps stages that are done, billed or used stock", () => {
    expect(stageLock(stage({ status: "DONE" }), none)?.keep).toBeTruthy();
    expect(stageLock(stage({ billedPaise: 100 }), none)).toMatchObject({ billing: true, keep: "It has a bill" });
    expect(stageLock(stage(), new Set(["a"]))?.keep).toBe("Stock was used for it");
  });

  it("opens a stage as an editor draft", () => expect(toDraft(stage())).toMatchObject({ id: "a", enabled: true, ownerUserId: "u1", tasks: ["Draw"] }));
});
