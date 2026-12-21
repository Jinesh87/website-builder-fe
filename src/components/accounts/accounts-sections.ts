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
const ACCOUNTS_SECTIONS: { id: AccountsSection; label: string }[] = [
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

/** Views that belong to a part of Accounts the client can turn off under Apps. */
const SECTION_MODULE: Partial<Record<AccountsSection, string>> = {
  quotations: "accounts.quotations",
  stock: "accounts.stock",
  "stock-history": "accounts.stock",
  purchases: "accounts.purchases",
  suppliers: "accounts.purchases",
  expenses: "accounts.expenses",
  reports: "accounts.reports",
};

export function accountsSections(activeModules: string[]) {
  return ACCOUNTS_SECTIONS.filter(({ id }) => {
    const module = SECTION_MODULE[id];
    return !module || activeModules.includes(module);
  });
}

export function parseAccountsSection(value: string | null, activeModules: string[]): AccountsSection {
  return accountsSections(activeModules).find((section) => section.id === value)?.id ?? "invoices";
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
