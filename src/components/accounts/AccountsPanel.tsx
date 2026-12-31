import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { accountsApi, type AccountsSettings } from "../../api/accounts.ts";
import { errorMessage } from "../../api/http.ts";
import { useMay } from "../../auth/use-may.ts";
import type { WebsiteDetail } from "../../api/websites.ts";
import { ShopInventoryLogPanel, ShopInventoryPanel } from "../shop/ShopInventoryPanel.tsx";
import { accountsSections, parseAccountsSection, type AccountsSection } from "./accounts-sections.ts";
import { ListState } from "./accounts-ui.tsx";
import AccountsSettingsSection from "./AccountsSettingsSection.tsx";
import ExpensesSection from "./expenses/ExpensesSection.tsx";
import InvoicesSection from "./invoices/InvoicesSection.tsx";
import ItemsSection from "./items/ItemsSection.tsx";
import PeopleSection from "./people/PeopleSection.tsx";
import PurchasesSection from "./purchases/PurchasesSection.tsx";
import QuotationsSection from "./quotations/QuotationsSection.tsx";
import ReportsSection from "./reports/ReportsSection.tsx";

/** Accounts of one website: billing, stock, purchases, expenses and reports. Works without a shop; with one, both share products and stock. */
export default function AccountsPanel({ website, onChange }: { website: WebsiteDetail; onChange: (website: WebsiteDetail) => void }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isStaff, may } = useMay();
  const staffMay = isStaff ? may : undefined;
  const section = parseAccountsSection(searchParams.get("section"), website.activeModules, staffMay);
  const api = useMemo(() => accountsApi(website.id), [website.id]);
  const [settings, setSettings] = useState<AccountsSettings | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(() => {
    api
      .settings()
      .then(setSettings)
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [api]);
  useEffect(reload, [reload]);

  function setSection(next: AccountsSection) {
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        params.set("section", next);
        return params;
      },
      { replace: true },
    );
  }

  return (
    <div className="space-y-6">
      <div role="tablist" aria-label="Accounts" className="flex gap-1 overflow-x-auto border-b border-line">
        {accountsSections(website.activeModules, staffMay).map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={section === id}
            onClick={() => setSection(id)}
            className={`relative -mb-px whitespace-nowrap border-b-2 px-3 py-2 text-sm transition-colors ${
              section === id ? "border-ink font-medium text-ink" : "border-transparent text-ink-muted hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {!settings ? (
        <ListState error={error} loading={!error} empty={null} />
      ) : (
        <>
          {section === "invoices" && <InvoicesSection api={api} settings={settings} onInvoiceMade={reload} />}
          {section === "quotations" && <QuotationsSection api={api} settings={settings} onInvoiceMade={reload} />}
          {section === "customers" && <PeopleSection key="customer" api={api} kind="customer" />}
          {section === "suppliers" && <PeopleSection key="supplier" api={api} kind="supplier" />}
          {section === "expenses" && <ExpensesSection api={api} />}
          {section === "reports" && <ReportsSection api={api} />}
          {section === "items" && <ItemsSection api={api} settings={settings} />}
          {section === "stock" && <ShopInventoryPanel websiteId={website.id} lowStockAt={settings.lowStockAt} />}
          {section === "stock-history" && <ShopInventoryLogPanel websiteId={website.id} />}
          {section === "purchases" && <PurchasesSection api={api} />}
          {section === "settings" && (
            <AccountsSettingsSection api={api} website={website} settings={settings} onSaved={setSettings} onWebsiteChange={onChange} />
          )}
        </>
      )}
    </div>
  );
}
