import { BookOpenText } from "lucide-react";
import AccountsPanel from "../../components/accounts/AccountsPanel.tsx";
import WebsiteFeaturePage from "../../components/app/WebsiteFeaturePage.tsx";
import { useWebsitePicker } from "../../hooks/use-website-picker.ts";

/** Client "Accounts" page: billing, stock, purchases, expenses and reports of one website, with or without a shop. */
export default function AccountsPage() {
  const picker = useWebsitePicker("accounts:selectedWebsiteId", (item) => item.accountsFeatureEnabled, "accounts");
  return (
    <WebsiteFeaturePage
      title="Accounts"
      describeOne={(name) => `Billing, stock, purchases and reports of ${name}.`}
      describeMany="Choose a website to see its billing, stock, purchases and reports."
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
