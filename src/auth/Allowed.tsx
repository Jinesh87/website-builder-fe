import type { ReactNode } from "react";
import type { StaffPermission } from "../api/team.ts";
import { useMay } from "./use-may.ts";

/** Shows its content to the owner, and to staff who were given this permission (or one of these). The server checks every request again. */
export default function Allowed({ to, children }: { to: StaffPermission | StaffPermission[]; children: ReactNode }) {
  return [to].flat().some(useMay().may) ? <>{children}</> : null;
}
