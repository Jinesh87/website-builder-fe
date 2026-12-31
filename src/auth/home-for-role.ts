import type { AuthUser } from "../api/auth.ts";
import type { StaffPermission } from "../api/team.ts";

/** Where a staff member lands after signing in: the first of these they were given. */
const STAFF_HOMES: [StaffPermission, string][] = [
  ["projects.own", "/my-work"],
  ["support.tickets", "/tickets"],
  ["sales.view", "/shop"],
  ["sales.pos", "/shop/pos"],
  ["accounts.view", "/accounts"],
  ["website.enquiries", "/enquiries"],
  ["website.edit", "/edit-website"],
  ["appointments.manage", "/appointments"],
  ["rooms.manage", "/rooms"],
  ["newsletter.manage", "/newsletter"],
];

export function homeForRole(user: Pick<AuthUser, "role" | "permissions" | "crmAccess">): string {
  if (user.role === "SUPER_ADMIN") return "/admin";
  if (user.role === "PARTNER") return "/partner/dashboard";
  if (user.role === "STAFF") return STAFF_HOMES.find(([permission]) => user.permissions?.includes(permission))?.[1] ?? (user.crmAccess && user.crmAccess !== "NONE" ? "/leads" : "/my-account");
  return "/dashboard";
}
