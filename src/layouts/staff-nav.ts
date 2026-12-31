import { BedDouble, BookOpenText, CalendarClock, Contact, FolderKanban, Globe, Inbox, LifeBuoy, ListTodo, Mail, ShoppingBag, UserCog } from "lucide-react";
import type { StaffPermission } from "../api/team.ts";
import { accountsSections } from "../components/accounts/accounts-sections.ts";
import type { ShellNavChild, ShellNavItem } from "./AppShell.tsx";

type Counts = { enquiries: number; tickets: number };
const group = (children: ShellNavChild[]) => (children.length > 1 ? { children, collapsible: true } : {});

/** A staff member's sidebar: only the pages the owner allowed them, in modules that are installed. */
export function staffNav(permissions: StaffPermission[], modules: string[], posOn: boolean, counts: Counts, leads: boolean): ShellNavItem[] {
  const may = (permission: StaffPermission) => permissions.includes(permission);
  const when = <T,>(shown: boolean, ...items: T[]) => (shown ? items : []);
  const shop = [
    ...when<ShellNavChild>(
      may("sales.view"),
      { label: "Orders", to: "/shop?section=orders" },
      { label: "Products", to: "/shop?section=products", isDefault: true },
      { label: "Inventory", to: "/shop?section=inventory" },
      { label: "Customers", to: "/shop?section=customers" },
    ),
    ...when<ShellNavChild>(may("sales.offers"), { label: "Offers", to: "/shop?section=offers" }),
    ...when<ShellNavChild>(may("sales.reports"), { label: "Sales summary", to: "/shop/sales" }),
    ...when<ShellNavChild>(posOn && may("sales.pos"), { label: "POS", to: "/shop/pos" }),
    ...when<ShellNavChild>(posOn && may("sales.pos") && may("sales.view"), { label: "POS sales", to: "/shop/pos/sales" }),
  ];
  const accounts = accountsSections(modules, may).map(({ id, label }, index) => ({ label, to: `/accounts?section=${id}`, isDefault: index === 0 }));
  const projects = [
    { label: may("projects.view") ? "All projects" : "My projects", to: "/projects?section=projects", isDefault: true },
    ...when(may("projects.edit"), { label: "Workflow templates", to: "/projects?section=workflows" }),
    ...when(may("projects.reports"), { label: "Reports", to: "/projects?section=reports" }),
  ];
  return [
    ...when<ShellNavItem>(
      modules.includes("projects") && may("projects.own"),
      { label: "My work", icon: ListTodo, to: "/my-work" },
      { label: "Projects", icon: FolderKanban, to: "/projects", ...group(projects) },
    ),
    ...when<ShellNavItem>(modules.includes("shop") && shop.length > 0, { label: "Shop", icon: ShoppingBag, to: may("sales.view") ? "/shop" : "/shop/pos", ...group(shop) }),
    ...when<ShellNavItem>(modules.includes("accounts") && may("accounts.view"), { label: "Accounts", icon: BookOpenText, to: "/accounts", ...group(accounts) }),
    ...when<ShellNavItem>(modules.includes("crm") && leads, { label: "Leads", icon: Contact, to: "/leads" }),
    ...when<ShellNavItem>(may("website.enquiries"), { label: "Enquiries", icon: Inbox, to: "/enquiries", badge: counts.enquiries }),
    ...when<ShellNavItem>(may("website.edit"), { label: "Edit website", icon: Globe, to: "/edit-website" }),
    ...when<ShellNavItem>(modules.includes("appointments") && may("appointments.manage"), { label: "Appointments", icon: CalendarClock, to: "/appointments" }),
    ...when<ShellNavItem>(modules.includes("rooms") && may("rooms.manage"), { label: "Rooms", icon: BedDouble, to: "/rooms" }),
    ...when<ShellNavItem>(modules.includes("newsletter") && may("newsletter.manage"), { label: "Newsletter", icon: Mail, to: "/newsletter" }),
    ...when<ShellNavItem>(modules.includes("support") && may("support.tickets"), { label: "Tickets", icon: LifeBuoy, to: "/tickets", activePrefixes: ["/tickets"], badge: counts.tickets }),
    { label: "My account", icon: UserCog, to: "/my-account" },
  ];
}
