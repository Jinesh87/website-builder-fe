import { LifeBuoy, UserCog } from "lucide-react";
import { useSupportUnread } from "../hooks/use-support-unread.ts";
import AppShell, { type ShellNavItem } from "./AppShell.tsx";

function staffNav(unread: number): ShellNavItem[] {
  return [
    { label: "Tickets", icon: LifeBuoy, to: "/tickets", activePrefixes: ["/tickets"], badge: unread },
    { label: "My account", icon: UserCog, to: "/my-account" },
  ];
}

/** A client's staff member: support tickets and their own password, nothing else. */
export default function StaffLayout() {
  const unread = useSupportUnread(true);
  return <AppShell tone="light" nav={staffNav(unread)} roleLabel="Staff" />;
}
