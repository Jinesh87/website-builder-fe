export type AccountsSection = "invoices" | "items" | "stock" | "stock-history" | "purchases" | "settings";

/** The Accounts views, in the order of the sidebar and the tabs. The first one is the default. */
export const ACCOUNTS_SECTIONS: { id: AccountsSection; label: string }[] = [
  { id: "invoices", label: "Invoices" },
  { id: "items", label: "Items" },
  { id: "stock", label: "Stock" },
  { id: "stock-history", label: "Stock history" },
  { id: "purchases", label: "Purchases" },
  { id: "settings", label: "Settings" },
];

export function parseAccountsSection(value: string | null): AccountsSection {
  return ACCOUNTS_SECTIONS.find((section) => section.id === value)?.id ?? "invoices";
}
