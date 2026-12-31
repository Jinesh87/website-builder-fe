import type { AuthUser } from "../api/auth.ts";
import type { StaffPermission } from "../api/team.ts";
import { useAuth } from "./auth-context.ts";

/** What someone may do: the owner (and Super Admin) everything, staff only what the Team page gives them. */
export function mayOf(user: Pick<AuthUser, "role" | "permissions"> | null) {
  const isStaff = user?.role === "STAFF";
  return { isStaff, may: (permission: StaffPermission) => !isStaff || Boolean(user?.permissions?.includes(permission)) };
}

export const useMay = () => mayOf(useAuth().user);
