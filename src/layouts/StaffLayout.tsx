import { useAuth } from "../auth/auth-context.ts";
import { useSupportUnread } from "../hooks/use-support-unread.ts";
import { useWebsiteEnquiryCounts } from "../hooks/use-website-enquiry-counts.ts";
import AppShell from "./AppShell.tsx";
import { staffNav } from "./staff-nav.ts";

/** A client's staff member: the modules they were given, and their own password. */
export default function StaffLayout() {
  const { user } = useAuth();
  const permissions = user?.permissions ?? [];
  const modules = user?.client?.activeModules ?? [];
  const tickets = useSupportUnread(modules.includes("support") && permissions.includes("support.tickets"));
  const enquiries = useWebsiteEnquiryCounts(permissions.includes("website.enquiries")).total;
  return <AppShell tone="light" nav={staffNav(permissions, modules, Boolean(user?.client?.posEnabled), { enquiries, tickets }, (user?.crmAccess ?? "NONE") !== "NONE")} roleLabel="Staff" />;
}
