import { adminClientsApi, type Client } from "../../api/admin-clients.ts";
import FeatureSwitchPanel from "./FeatureSwitchPanel.tsx";

/** Super Admin: lets a company collect newsletter subscribers on its websites and send them newsletters. */
export default function NewsletterFeaturePanel({ client, onChange }: { client: Client; onChange: (client: Client) => void }) {
  return (
    <FeatureSwitchPanel
      title="Newsletter"
      description="Signup boxes on this company's websites save subscribers (each gets a welcome email), and the company can send newsletters to them. Sending through their own Resend or Brevo account is free; otherwise each website's hosting plan sets a monthly email limit. While off, signup boxes only show a thank-you and save nothing."
      label="Newsletter available for this company"
      isSelected={client.newsletterFeatureEnabled}
      onToggle={async (value) => onChange(await adminClientsApi.setNewsletterFeature(client.id, value))}
    />
  );
}
