import { adminClientsApi, type Client } from "../../api/admin-clients.ts";
import FeatureSwitchPanel from "./FeatureSwitchPanel.tsx";

/** Super Admin: lets a company show its websites in extra languages. */
export default function LanguagesFeaturePanel({ client, onChange }: { client: Client; onChange: (client: Client) => void }) {
  return (
    <FeatureSwitchPanel
      title="Website languages"
      description="Allow this company to show its websites in extra languages, with a language switcher for visitors. The text is translated by AI and paid with the company's connects. Turning this off removes the extra languages from all their websites."
      label="Website languages available for this company"
      isSelected={client.languagesFeatureEnabled}
      onToggle={async (value) => onChange(await adminClientsApi.setLanguagesFeature(client.id, value))}
    />
  );
}
