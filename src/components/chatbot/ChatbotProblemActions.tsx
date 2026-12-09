import { Coins, KeyRound, RefreshCw, Settings } from "lucide-react";
import { Link } from "react-router-dom";
import type { ChatbotProblem } from "../../api/chatbot.ts";
import { useAuth } from "../../auth/auth-context.ts";
import type { ChatbotSection } from "./ChatbotPanel.tsx";
import { ownKeySettingsPath } from "./own-key-settings.ts";

const LINK = "inline-flex items-center gap-1 font-semibold underline-offset-2 hover:underline";

/** The fix for each chatbot problem: buy connects, fix the OpenAI key, raise the limit or learn the site again. */
export default function ChatbotProblemActions({
  problems,
  clientId,
  rebuilding,
  onOpenSection,
  onRebuild,
}: {
  problems: ChatbotProblem[];
  clientId: string;
  rebuilding: boolean;
  onOpenSection: (section: ChatbotSection) => void;
  onRebuild: () => void;
}) {
  const { user } = useAuth();
  const has = (code: ChatbotProblem["code"]) => problems.some((problem) => problem.code === code);
  const keySettings = ownKeySettingsPath(user, clientId);

  return (
    <>
      {has("NO_CONNECTS") && user?.role === "CLIENT" && (
        <Link to="/connects" className={LINK}>
          <Coins className="size-3.5" aria-hidden />
          Buy connects
        </Link>
      )}
      {has("OWN_KEY_FAILED") && keySettings && (
        <Link to={keySettings} className={LINK}>
          <KeyRound className="size-3.5" aria-hidden />
          Fix OpenAI key
        </Link>
      )}
      {has("DAILY_LIMIT") && (
        <button type="button" className={LINK} onClick={() => onOpenSection("setup")}>
          <Settings className="size-3.5" aria-hidden />
          Raise daily limit
        </button>
      )}
      {has("KNOWLEDGE_FAILED") && (
        <button
          type="button"
          className={LINK}
          disabled={rebuilding}
          onClick={() => {
            onOpenSection("knowledge");
            onRebuild();
          }}
        >
          <RefreshCw className={`size-3.5 ${rebuilding ? "animate-spin" : ""}`} aria-hidden />
          Learn website again
        </button>
      )}
    </>
  );
}
