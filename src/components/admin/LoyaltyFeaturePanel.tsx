import { adminClientsApi, type Client } from "../../api/admin-clients.ts";
import FeatureSwitchPanel from "./FeatureSwitchPanel.tsx";

/** Super Admin: lets a company run loyalty points on its shops (Shop → Loyalty points). */
export default function LoyaltyFeaturePanel({ client, onChange }: { client: Client; onChange: (client: Client) => void }) {
  return (
    <FeatureSwitchPanel
      title="Loyalty points"
      description="Shoppers earn points on delivered orders and use them for money off at checkout. The company sets the earning rate, what a point is worth and when points expire, under Shop → Loyalty points. While off, shoppers can't earn or use points; balances are kept for when it's back on."
      label="Loyalty points available for this company"
      isSelected={client.loyaltyFeatureEnabled}
      onToggle={async (value) => onChange(await adminClientsApi.setLoyaltyFeature(client.id, value))}
    />
  );
}
