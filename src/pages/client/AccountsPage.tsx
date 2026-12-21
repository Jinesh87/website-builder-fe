import { BookOpenText } from "lucide-react";
import AccountsPanel from "../../components/accounts/AccountsPanel.tsx";
import WebsiteFeaturePage from "../../components/app/WebsiteFeaturePage.tsx";
import { useWebsitePicker } from "../../hooks/use-website-picker.ts";

/** Client "Accounts" page: invoices, items, stock and purchases of one website, with or without a shop. */
export default function AccountsPage() {
  const picker = useWebsitePicker("accounts:selectedWebsiteId", (item) => item.accountsFeatureEnabled, "accounts");
  return (
    <WebsiteFeaturePage
      title="Accounts"
      describeOne={(name) => `Invoices, stock and purchases of ${name}.`}
      describeMany="Choose a website to see its invoices, stock and purchases."
      empty={{
        icon: BookOpenText,
        title: "No accounts yet",
        text: "You need a website to use Accounts. If you have one, contact us to have Accounts turned on.",
      }}
      picker={picker}
    >
      {(website, setWebsite) => <AccountsPanel key={website.id} website={website} onChange={setWebsite} />}
    </WebsiteFeaturePage>
  );
}
