export type AccountsSection =
  | "invoices"
  | "quotations"
  | "customers"
  | "items"
  | "stock"
  | "stock-history"
  | "purchases"
  | "suppliers"
  | "expenses"
  | "reports"
  | "settings";

/** The Accounts views, in the order of the sidebar and the tabs. The first one is the default. */
export const ACCOUNTS_SECTIONS: { id: AccountsSection; label: string }[] = [
  { id: "invoices", label: "Invoices" },
  { id: "quotations", label: "Quotations" },
  { id: "customers", label: "Customers" },
  { id: "items", label: "Items" },
  { id: "stock", label: "Stock" },
  { id: "stock-history", label: "Stock history" },
  { id: "purchases", label: "Purchases" },
  { id: "suppliers", label: "Suppliers" },
  { id: "expenses", label: "Expenses" },
  { id: "reports", label: "Reports" },
  { id: "settings", label: "Settings" },
];

export function parseAccountsSection(value: string | null): AccountsSection {
  return ACCOUNTS_SECTIONS.find((section) => section.id === value)?.id ?? "invoices";
}

/** The address parameter that opens one record of a section, e.g. `?section=invoices&invoice=<id>`. */
export const RECORD_PARAM = {
  invoices: "invoice",
  quotations: "quotation",
  customers: "customer",
  purchases: "purchase",
  suppliers: "supplier",
} as const;
export type RecordSection = keyof typeof RECORD_PARAM;
