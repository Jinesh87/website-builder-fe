import { adminClientsApi, type Client } from "../../api/admin-clients.ts";
import FeatureSwitchPanel from "./FeatureSwitchPanel.tsx";

/** Super Admin: lets a company sell gift cards on its shops (Shop → Gift cards). */
export default function GiftCardFeaturePanel({ client, onChange }: { client: Client; onChange: (client: Client) => void }) {
  return (
    <FeatureSwitchPanel
      title="Gift cards"
      description="Shoppers buy gift cards from their account and send them to a friend by email, now or on a date. The code works at checkout until its balance is used up. The company sets the amounts, how long cards last and their look under Shop → Gift cards. While off, cards can't be bought or used; balances are kept for when it's back on."
      label="Gift cards available for this company"
      isSelected={client.giftCardFeatureEnabled}
      onToggle={async (value) => onChange(await adminClientsApi.setGiftCardFeature(client.id, value))}
    />
  );
}
