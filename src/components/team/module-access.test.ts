import { describe, expect, it } from "vitest";
import { mayOf } from "../../auth/use-may.ts";
import { homeForRole } from "../../auth/home-for-role.ts";
import { staffNav } from "../../layouts/staff-nav.ts";
import { accountsSections } from "../accounts/accounts-sections.ts";
import { parseShopSection } from "../shop/shop-sections.ts";
import { MODULE_ACCESS, moduleSummary, togglePermission } from "./module-access.ts";
import type { StaffPermission } from "../../api/team.ts";

const sales = MODULE_ACCESS.find((item) => item.id === "sales")!;
const staff = (...permissions: StaffPermission[]) => mayOf({ role: "STAFF", permissions }).may;

describe("staff access", () => {
  it("taking the base away takes its actions, but not the till", () => {
    const all: StaffPermission[] = ["sales.view", "sales.orders", "sales.refunds", "sales.pos", "accounts.view"];
    expect(togglePermission(all, sales, "sales.view", false)).toEqual(["sales.pos", "accounts.view"]);
    expect(togglePermission(all, sales, "sales.orders", false)).not.toContain("sales.refunds");
    expect(togglePermission(["sales.view"], sales, "sales.refunds", true)).toContain("sales.orders");
  });

  it("says in words what someone can do", () => {
    expect(moduleSummary(["accounts.view"])).toEqual(["Accounts: view only"]);
    expect(moduleSummary(["accounts.view", "accounts.edit"])).toEqual(["Accounts: change"]);
    expect(moduleSummary(["website.edit", "website.publish"])).toEqual(["Website admin: edit, publish"]);
    expect(moduleSummary(["website.enquiries"])).toEqual(["Website admin: enquiries"]);
    expect(moduleSummary(["projects.own"])).toEqual([]);
  });

  it("lands on, and lists, only what was given", () => {
    expect(homeForRole({ role: "STAFF", permissions: ["accounts.view"] })).toBe("/accounts");
    expect(homeForRole({ role: "STAFF", permissions: [] })).toBe("/my-account");
    const nav = staffNav(["accounts.view"], ["accounts", "shop", "projects"], true, { enquiries: 0, tickets: 0 }, false);
    expect(nav.map((item) => item.label)).toEqual(["Accounts", "My account"]);
    expect(staffNav(["sales.pos"], ["shop"], true, { enquiries: 0, tickets: 0 }, false)[0]).toMatchObject({ label: "Shop", to: "/shop/pos" });
    // Given, but the module was uninstalled since.
    expect(staffNav(["accounts.view"], [], false, { enquiries: 0, tickets: 0 }, false).map((item) => item.label)).toEqual(["My account"]);
  });

  it("access to leads alone is enough to have something to open", () => {
    expect(homeForRole({ role: "STAFF", permissions: [], crmAccess: "STAFF" })).toBe("/leads");
    expect(staffNav([], ["crm"], false, { enquiries: 0, tickets: 0 }, true).map((item) => item.label)).toEqual(["Leads", "My account"]);
    expect(staffNav([], [], false, { enquiries: 0, tickets: 0 }, true).map((item) => item.label)).toEqual(["My account"]);
  });

  it("keeps the owner's tabs away from staff, not from the owner", () => {
    const tabs = (may?: ReturnType<typeof staff>) => accountsSections(["accounts.reports"], may).map((item) => item.id);
    expect(tabs(staff("accounts.view"))).not.toContain("reports");
    expect(tabs(staff("accounts.view", "accounts.reports"))).toContain("reports");
    expect(tabs(staff("accounts.view", "accounts.reports"))).not.toContain("settings");
    expect(tabs()).toContain("settings");
    const site = { hasTempleSchedule: false, staffMay: staff("sales.view") };
    expect(parseShopSection("razorpay", true, site)).toBe("products");
    expect(parseShopSection("coupons", true, site)).toBe("products");
    expect(parseShopSection("orders", true, site)).toBe("orders");
    expect(parseShopSection("razorpay", true)).toBe("razorpay");
  });
});
