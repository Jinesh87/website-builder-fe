import { adminClientsApi, type Client } from "../../api/admin-clients.ts";
import FeatureSwitchPanel from "./FeatureSwitchPanel.tsx";

/** Super Admin: lets a company take support tickets on its websites and add staff to answer them. */
export default function SupportTicketsFeaturePanel({ client, onChange }: { client: Client; onChange: (client: Client) => void }) {
  return (
    <FeatureSwitchPanel
      title="Support tickets"
      description="The company can turn on a help desk for its websites: visitors raise tickets and follow them under My Tickets, and the company answers them from its dashboard. It can also add staff logins on a Team page and assign tickets to them. While off, nothing new can be raised and staff can't open tickets."
      label="Support tickets available for this company"
      isSelected={client.supportTicketsFeatureEnabled}
      onToggle={async (value) => onChange(await adminClientsApi.setSupportTicketsFeature(client.id, value))}
    />
  );
}
