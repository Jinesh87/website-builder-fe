import { Bot } from "lucide-react";
import WebsiteFeaturePage from "../../components/app/WebsiteFeaturePage.tsx";
import ChatbotPanel from "../../components/chatbot/ChatbotPanel.tsx";
import { useWebsitePicker } from "../../hooks/use-website-picker.ts";

/** Client "AI Chatbot" page: pick a website that has the chatbot feature, then set up its assistant. */
export default function ChatbotPage() {
  const picker = useWebsitePicker("chatbot:selectedWebsiteId", (item) => item.chatbotFeatureEnabled, "chatbot");
  return (
    <WebsiteFeaturePage
      title="AI Chatbot"
      describeOne={(name) => `The AI assistant that answers visitors on ${name}.`}
      describeMany="Choose a website to set up its AI assistant."
      empty={{
        icon: Bot,
        title: "No AI chatbot yet",
        text: "The AI chatbot isn't available for your websites. Contact us to have it turned on.",
      }}
      picker={picker}
    >
      {(website) => <ChatbotPanel key={website.id} website={website} />}
    </WebsiteFeaturePage>
  );
}
