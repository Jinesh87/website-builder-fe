import type { StaffStatus, StaffTicketAccess } from "../../api/team.ts";
import type { SelectOption } from "../ui/SelectInput.tsx";

export const ACCESS_OPTIONS: SelectOption<StaffTicketAccess>[] = [
  { value: "ASSIGNED", label: "Only tickets assigned to them" },
  { value: "ALL", label: "All tickets" },
];

export const ACCESS_SHORT: Record<StaffTicketAccess, string> = { ASSIGNED: "Assigned only", ALL: "All tickets" };

export const STATUS_META: Record<StaffStatus, { label: string; className: string; hint: string }> = {
  INVITED: { label: "Invited", className: "bg-amber-50 text-amber-700", hint: "Hasn't set a password yet" },
  ACTIVE: { label: "Active", className: "bg-emerald-50 text-emerald-700", hint: "Can sign in" },
  DISABLED: { label: "Disabled", className: "bg-canvas text-ink-muted", hint: "Can't sign in" },
};
