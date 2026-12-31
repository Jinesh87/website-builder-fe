import type { StaffPermission } from "../../api/team.ts";

export type AccessAction = { permission: StaffPermission; label: string; short: string };
/** One box on the staff form. */
export type ModuleAccess = {
  id: string;
  title: string;
  /** Shown while this module is installed; none = always. */
  module?: string;
  /** What the others build on: they show, and count, only while it is ticked. */
  base?: AccessAction;
  actions: AccessAction[];
  /** Things that work without the base. */
  extra?: (AccessAction & { module?: string })[];
  note?: string;
};

/** Every module but Projects and Support, which have their own choices. */
export const MODULE_ACCESS: ModuleAccess[] = [
  {
    id: "sales",
    title: "Sales (shop)",
    module: "shop",
    base: { permission: "sales.view", label: "See products, stock, orders and customers", short: "see" },
    actions: [
      { permission: "sales.orders", label: "Update orders: processing, shipped, delivered", short: "orders" },
      { permission: "sales.refunds", label: "Cancel orders and give refunds", short: "refunds" },
      { permission: "sales.products", label: "Add and change products, categories and stock", short: "products" },
      { permission: "sales.offers", label: "Make coupons and offers", short: "offers" },
      { permission: "sales.reports", label: "See the sales summary", short: "reports" },
      { permission: "sales.delete", label: "Delete products and categories", short: "delete" },
    ],
    extra: [{ permission: "sales.pos", label: "Sell at the till (POS)", short: "till", module: "shop.pos" }],
    note: "Payment settings and shop settings stay with you.",
  },
  {
    id: "accounts",
    title: "Accounts",
    module: "accounts",
    base: { permission: "accounts.view", label: "See invoices, quotations, purchases, expenses and customers", short: "see" },
    actions: [
      { permission: "accounts.edit", label: "Make and change them, and record payments", short: "change" },
      { permission: "accounts.reports", label: "See reports: sales, profit and GST", short: "reports" },
      { permission: "accounts.delete", label: "Cancel invoices and delete records", short: "delete" },
    ],
    note: "Accounts settings stay with you.",
  },
  {
    id: "website",
    title: "Website admin",
    base: { permission: "website.edit", label: "Change pages in the website editor (saved as a draft)", short: "edit" },
    actions: [{ permission: "website.publish", label: "Publish the changes to the live website", short: "publish" }],
    extra: [{ permission: "website.enquiries", label: "Read and answer enquiries", short: "enquiries" }],
    note: "Domain, plan, AI and deleting a website stay with you.",
  },
  {
    id: "appointments",
    title: "Appointments",
    module: "appointments",
    actions: [],
    extra: [{ permission: "appointments.manage", label: "Manage bookings and time slots", short: "bookings and slots" }],
  },
  {
    id: "rooms",
    title: "Room booking",
    module: "rooms",
    actions: [],
    extra: [{ permission: "rooms.manage", label: "Front desk: bookings, check-in and payments", short: "front desk" }],
    note: "Prices, settings and refunds stay with you.",
  },
  {
    id: "newsletter",
    title: "Newsletter",
    module: "newsletter",
    actions: [],
    extra: [{ permission: "newsletter.manage", label: "Write and send newsletters", short: "write and send" }],
  },
];

/** The same permissions with one ticked or not. Taking the base away takes its actions away too; a refund needs order updates. */
export function togglePermission(permissions: StaffPermission[], module: ModuleAccess, permission: StaffPermission, on: boolean): StaffPermission[] {
  const next = new Set(permissions);
  if (on) {
    next.add(permission);
    if (permission === "sales.refunds") next.add("sales.orders");
  } else {
    next.delete(permission);
    if (permission === module.base?.permission) module.actions.forEach((action) => next.delete(action.permission));
    if (permission === "sales.orders") next.delete("sales.refunds");
  }
  return [...next];
}

/** One line per module for the staff list, e.g. "Accounts: change, reports" or "Accounts: view only". */
export function moduleSummary(permissions: StaffPermission[]): string[] {
  return MODULE_ACCESS.flatMap(({ title, base, actions, extra = [] }) => {
    const given = [...actions, ...extra].filter((action) => permissions.includes(action.permission)).map((action) => action.short);
    const hasBase = Boolean(base && permissions.includes(base.permission));
    if (!hasBase && given.length === 0) return [];
    const viewOnly = base?.permission.endsWith(".view") ? "view only" : base?.short;
    if (hasBase && viewOnly && !viewOnly.startsWith("view")) given.unshift(viewOnly);
    return [`${title}: ${given.length ? given.join(", ") : viewOnly}`];
  });
}
