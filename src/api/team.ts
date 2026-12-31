import { request } from "./http.ts";

export type StaffTicketAccess = "ALL" | "ASSIGNED";
/** CRM app: NONE hides Leads; STAFF sees only their own leads; MANAGER sees and assigns all. */
export type StaffCrmAccess = "NONE" | "STAFF" | "MANAGER";
/** INVITED: hasn't set a password yet. DISABLED: the owner turned the login off. */
export type StaffStatus = "INVITED" | "ACTIVE" | "DISABLED";

export type StaffMember = {
  /** The staff member's login id. */
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  ticketAccess: StaffTicketAccess;
  crmAccess: StaffCrmAccess;
  status: StaffStatus;
  lastSignedInAt: string | null;
  createdAt: string;
};

export type AddStaffInput = { fullName: string; email: string; phone?: string; ticketAccess: StaffTicketAccess; crmAccess?: StaffCrmAccess };
export type UpdateStaffInput = { fullName?: string; phone?: string; ticketAccess?: StaffTicketAccess; crmAccess?: StaffCrmAccess };

const BASE = "/account/team";
type MemberResponse = { member: StaffMember };

/** Client owner's Team page: staff logins that answer support tickets. */
export const teamApi = {
  list: () => request<{ members: StaffMember[] }>(BASE).then((data) => data.members),
  add: (input: AddStaffInput) => request<{ member: StaffMember; inviteSent: boolean }>(BASE, { method: "POST", body: input }),
  update: (id: string, input: UpdateStaffInput) =>
    request<MemberResponse>(`${BASE}/${id}`, { method: "PATCH", body: input }).then((data) => data.member),
  setEnabled: (id: string, enabled: boolean) =>
    request<MemberResponse>(`${BASE}/${id}/enabled`, { method: "PUT", body: { enabled } }).then((data) => data.member),
  resendInvite: (id: string) => request<{ inviteSent: boolean }>(`${BASE}/${id}/invite`, { method: "POST" }),
  remove: (id: string) => request<void>(`${BASE}/${id}`, { method: "DELETE" }),
};
