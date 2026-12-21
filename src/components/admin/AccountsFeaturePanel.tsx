import { adminClientsApi, type Client } from "../../api/admin-clients.ts";
import FeatureSwitchPanel from "./FeatureSwitchPanel.tsx";

/** Super Admin: gives a company the Accounts menu (invoices, items, stock and purchases). */
export default function AccountsFeaturePanel({ client, onChange }: { client: Client; onChange: (client: Client) => void }) {
  return (
    <FeatureSwitchPanel
      title="Accounts"
      description="The company makes GST invoices, keeps stock and records purchases under Accounts, with or without an online shop. With a shop, both use the same products and stock. While off, the menu is hidden; invoices and purchases are kept for when it's back on."
      label="Accounts available for this company"
      isSelected={client.accountsFeatureEnabled}
      onToggle={async (value) => onChange(await adminClientsApi.setAccountsFeature(client.id, value))}
    />
  );
}
