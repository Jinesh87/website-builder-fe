import type { StaffCrmAccess, StaffMember, StaffPermission, StaffStatus, StaffTicketAccess } from "../../api/team.ts";
import { moduleSummary } from "./module-access.ts";
import type { SelectOption } from "../ui/SelectInput.tsx";

export const ACCESS_OPTIONS: SelectOption<StaffTicketAccess>[] = [
  { value: "ASSIGNED", label: "Only tickets assigned to them" },
  { value: "ALL", label: "All tickets" },
];

export const ACCESS_SHORT: Record<StaffTicketAccess, string> = { ASSIGNED: "Assigned only", ALL: "All tickets" };

export const CRM_ACCESS_OPTIONS: SelectOption<StaffCrmAccess>[] = [
  { value: "NONE", label: "No access to leads" },
  { value: "STAFF", label: "Only leads given to them" },
  { value: "MANAGER", label: "All leads (can assign and delete)" },
];

export const CRM_ACCESS_SHORT: Record<StaffCrmAccess, string> = { NONE: "No leads", STAFF: "Own leads", MANAGER: "All leads" };

export const STATUS_META: Record<StaffStatus, { label: string; className: string; hint: string }> = {
  INVITED: { label: "Invited", className: "bg-amber-50 text-amber-700", hint: "Hasn't set a password yet" },
  ACTIVE: { label: "Active", className: "bg-emerald-50 text-emerald-700", hint: "Can sign in" },
  DISABLED: { label: "Disabled", className: "bg-canvas text-ink-muted", hint: "Can't sign in" },
};

/** How much of Projects someone sees. */
export type ProjectLevel = "none" | "own" | "all";
export const PROJECT_LEVELS: SelectOption<ProjectLevel>[] = [
  { value: "none", label: "No access" },
  { value: "own", label: "Only the stages given to them" },
  { value: "all", label: "All projects" },
];

/** Actions that can be allowed on top of seeing all projects. */
export const PROJECT_ACTIONS: { permission: StaffPermission; label: string; short: string }[] = [
  { permission: "projects.edit", label: "Start and change projects and workflows", short: "change" },
  { permission: "projects.approve", label: "Approve stages and close projects", short: "approve" },
  { permission: "projects.money", label: "See prices and costs, and make bills", short: "money" },
  { permission: "projects.reports", label: "See reports", short: "reports" },
  { permission: "projects.delete", label: "Delete projects and workflows", short: "delete" },
];

export const projectLevel = (permissions: StaffPermission[]): ProjectLevel =>
  permissions.includes("projects.view") ? "all" : permissions.includes("projects.own") ? "own" : "none";

/** The same permissions with another Projects level. Lowering it takes the extra actions away. */
export function withProjectLevel(permissions: StaffPermission[], level: ProjectLevel): StaffPermission[] {
  const others = permissions.filter((permission) => !permission.startsWith("projects."));
  if (level === "none") return others;
  if (level === "own") return [...others, "projects.own"];
  return [...others, "projects.own", "projects.view", ...PROJECT_ACTIONS.map((action) => action.permission).filter((item) => permissions.includes(item))];
}

/** One line per module for the staff list, e.g. "Projects: all (approve, reports)". */
export function accessSummary({ permissions, ticketAccess, crmAccess = "NONE" }: Pick<StaffMember, "permissions" | "ticketAccess"> & Partial<Pick<StaffMember, "crmAccess">>): string[] {
  const level = projectLevel(permissions);
  const extra = PROJECT_ACTIONS.filter((action) => permissions.includes(action.permission)).map((action) => action.short);
  return [
    ...(level === "own" ? ["Projects: own stages"] : level === "all" ? [`Projects: all${extra.length ? ` (${extra.join(", ")})` : ", view only"}`] : []),
    ...moduleSummary(permissions),
    ...(crmAccess !== "NONE" ? [`Leads: ${CRM_ACCESS_SHORT[crmAccess].toLowerCase()}`] : []),
    ...(permissions.includes("support.tickets") ? [`Support: ${ACCESS_SHORT[ticketAccess].toLowerCase()}`] : []),
  ];
}
