import { adminClientsApi, type Client } from "../../api/admin-clients.ts";
import FeatureSwitchPanel from "./FeatureSwitchPanel.tsx";

/** Super Admin: lets a company add the AI chatbot to its websites. */
export default function ChatbotFeaturePanel({ client, onChange }: { client: Client; onChange: (client: Client) => void }) {
  return (
    <FeatureSwitchPanel
      title="AI chatbot"
      description="Allow this company to add an AI assistant to its websites. They turn it on per website and customize it. Visitor chats are paid with the company's connects. Turning this off removes the chat from all their websites."
      label="AI chatbot available for this company"
      isSelected={client.chatbotFeatureEnabled}
      onToggle={async (value) => onChange(await adminClientsApi.setChatbotFeature(client.id, value))}
    />
  );
}
