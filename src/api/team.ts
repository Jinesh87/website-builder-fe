import { request } from "./http.ts";

export type StaffTicketAccess = "ALL" | "ASSIGNED";
/** CRM app: NONE hides Leads; STAFF sees only their own leads; MANAGER sees and assigns all. */
export type StaffCrmAccess = "NONE" | "STAFF" | "MANAGER";
/** INVITED: hasn't set a password yet. DISABLED: the owner turned the login off. */
export type StaffStatus = "INVITED" | "ACTIVE" | "DISABLED";

/** What the owner can allow, module by module. Same keys as the backend's staff-permissions.ts. */
export type StaffPermission =
  | "support.tickets"
  | "projects.own"
  | "projects.view"
  | "projects.edit"
  | "projects.approve"
  | "projects.delete"
  | "projects.money"
  | "projects.reports"
  | "accounts.view"
  | "accounts.edit"
  | "accounts.delete"
  | "accounts.reports"
  | "sales.view"
  | "sales.orders"
  | "sales.refunds"
  | "sales.products"
  | "sales.offers"
  | "sales.reports"
  | "sales.delete"
  | "sales.pos"
  | "website.enquiries"
  | "website.edit"
  | "website.publish"
  | "appointments.manage"
  | "rooms.manage"
  | "newsletter.manage";

export type StaffMember = {
  /** The staff member's login id. */
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  ticketAccess: StaffTicketAccess;
  crmAccess: StaffCrmAccess;
  permissions: StaffPermission[];
  /** Their team or department: project stages given to that team are theirs too. */
  team: string | null;
  status: StaffStatus;
  lastSignedInAt: string | null;
  createdAt: string;
};

export type AddStaffInput = { fullName: string; email: string; phone?: string; team?: string; ticketAccess: StaffTicketAccess; permissions: StaffPermission[]; crmAccess?: StaffCrmAccess };
export type UpdateStaffInput = { fullName?: string; phone?: string; team?: string; ticketAccess?: StaffTicketAccess; permissions?: StaffPermission[]; crmAccess?: StaffCrmAccess };

const BASE = "/account/team";
type MemberResponse = { member: StaffMember };

/** Client owner's Team page: staff logins and what each may do. */
export const teamApi = {
  list: () => request<{ members: StaffMember[]; teams: string[] }>(BASE),
  add: (input: AddStaffInput) => request<{ member: StaffMember; inviteSent: boolean }>(BASE, { method: "POST", body: input }),
  update: (id: string, input: UpdateStaffInput) =>
    request<MemberResponse>(`${BASE}/${id}`, { method: "PATCH", body: input }).then((data) => data.member),
  setEnabled: (id: string, enabled: boolean) =>
    request<MemberResponse>(`${BASE}/${id}/enabled`, { method: "PUT", body: { enabled } }).then((data) => data.member),
  resendInvite: (id: string) => request<{ inviteSent: boolean }>(`${BASE}/${id}/invite`, { method: "POST" }),
  remove: (id: string) => request<void>(`${BASE}/${id}`, { method: "DELETE" }),
};
