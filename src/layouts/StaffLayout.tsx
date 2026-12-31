import { useEffect, useState } from "react";
import { Inbox, LifeBuoy, UserCog } from "lucide-react";
import { crmApi } from "../api/crm.ts";
import { useSupportUnread } from "../hooks/use-support-unread.ts";
import AppShell, { type ShellNavItem } from "./AppShell.tsx";

function staffNav(unread: number, leads: boolean): ShellNavItem[] {
  return [
    { label: "Tickets", icon: LifeBuoy, to: "/tickets", activePrefixes: ["/tickets"], badge: unread },
    ...(leads ? [{ label: "Leads", icon: Inbox, to: "/leads" }] : []),
    { label: "My account", icon: UserCog, to: "/my-account" },
  ];
}

/** Leads shows only when the company has the CRM app and this person was given access to it. */
function useCrmAccess(): boolean {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    let live = true;
    crmApi.meta().then(() => live && setOk(true), () => live && setOk(false));
    return () => {
      live = false;
    };
  }, []);
  return ok;
}

/** A client's staff member: support tickets, leads when allowed, and their own password. */
export default function StaffLayout() {
  const unread = useSupportUnread(true);
  const leads = useCrmAccess();
  return <AppShell tone="light" nav={staffNav(unread, leads)} roleLabel="Staff" />;
}
