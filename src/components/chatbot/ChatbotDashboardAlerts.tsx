import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { chatbotProblemsApi, type WebsiteChatbotProblems } from "../../api/chatbot.ts";
import ChatbotProblemsAlert from "./ChatbotProblemsAlert.tsx";

/** Dashboard: one warning per website whose live chatbot can't reply, linking to its AI Chatbot page. */
export default function ChatbotDashboardAlerts() {
  const [items, setItems] = useState<WebsiteChatbotProblems[]>([]);

  useEffect(() => {
    let cancelled = false;
    chatbotProblemsApi
      .list()
      .then((next) => !cancelled && setItems(next))
      // A failed check shouldn't block the dashboard; the AI Chatbot page shows the same warning.
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  if (!items.length) return null;
  return (
    <section aria-label="Chatbot alerts" className="mt-6 space-y-3">
      {items.map((item) => (
        <ChatbotProblemsAlert
          key={item.websiteId}
          title={`${item.websiteName}: chatbot isn't working properly`}
          problems={item.problems}
          actions={
            <Link
              to={`/chatbot?website=${item.websiteId}`}
              className="inline-flex items-center gap-1 font-semibold underline-offset-2 hover:underline"
            >
              Open AI Chatbot
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          }
        />
      ))}
    </section>
  );
}
