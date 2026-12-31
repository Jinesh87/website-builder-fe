import { describe, expect, it } from "vitest";
import { accessSummary, projectLevel, withProjectLevel } from "./team-labels.ts";
import { projectAccess } from "../projects/project-access.ts";

describe("staff access", () => {
  it("lowering the Projects level takes the extra actions away and keeps the other modules", () => {
    const all = withProjectLevel(["support.tickets", "projects.approve"], "all");
    expect(all).toEqual(["support.tickets", "projects.own", "projects.view", "projects.approve"]);
    expect(withProjectLevel(all, "own")).toEqual(["support.tickets", "projects.own"]);
    expect(withProjectLevel(all, "none")).toEqual(["support.tickets"]);
    expect(projectLevel(all)).toBe("all");
  });

  it("says in one line what someone can use", () => {
    expect(accessSummary({ permissions: ["projects.own", "projects.view", "projects.money"], ticketAccess: "ALL" })).toEqual(["Projects: all (money)"]);
    expect(accessSummary({ permissions: ["projects.own", "support.tickets"], ticketAccess: "ASSIGNED" })).toEqual(["Projects: own stages", "Support: assigned only"]);
  });

  it("the owner can do everything, staff only what they were given", () => {
    expect(projectAccess({ id: "1", role: "CLIENT", permissions: [] })).toMatchObject({ isStaff: false, edit: true, money: true, remove: true });
    expect(projectAccess({ id: "2", role: "STAFF", permissions: ["projects.own"] })).toMatchObject({ isStaff: true, view: false, edit: false, money: false, reports: false });
  });
});
