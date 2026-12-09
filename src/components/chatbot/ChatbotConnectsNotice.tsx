import { Coins, KeyRound, Settings } from "lucide-react";
import { Link } from "react-router-dom";
import type { ChatbotOverview } from "../../api/chatbot.ts";
import { formatConnects } from "../../api/wallet.ts";
import { useAuth } from "../../auth/auth-context.ts";
import FormAlert from "../ui/FormAlert.tsx";
import { ownKeySettingsPath } from "./own-key-settings.ts";

/**
 * Tells the owner the chatbot runs on connects (or their own OpenAI key), and warns when there aren't enough connects.
 * When a Super Admin lets the company use its own key, links to where the key is set.
 */
export default function ChatbotConnectsNotice({
  connects,
  clientId,
  shortageShownAbove = false,
}: {
  connects: ChatbotOverview["connects"];
  clientId: string;
  /** The chatbot's problem alert already says it's out of connects: just show the balance line. */
  shortageShownAbove?: boolean;
}) {
  const { user } = useAuth();
  const isAdmin = user?.role === "SUPER_ADMIN";
  const keySettings = ownKeySettingsPath(user, clientId);
  const keyLink = connects.ownKeyAvailable && keySettings && (
    <Link to={keySettings} className="inline-flex items-center gap-1 font-semibold underline-offset-2 hover:underline">
      <Settings className="size-3.5" aria-hidden />
      {connects.ownKey ? "OpenAI key settings" : isAdmin ? "Add the company's OpenAI key" : "Use your own OpenAI key"}
    </Link>
  );
  // The problem alert above already has its own "Buy connects".
  const buy = !isAdmin && !shortageShownAbove && (
    <Link to="/connects" className="inline-flex items-center gap-1 font-semibold underline-offset-2 hover:underline">
      <Coins className="size-3.5" aria-hidden />
      Buy connects
    </Link>
  );

  if (connects.ownKey) {
    return (
      <div className="flex flex-wrap items-start gap-x-3 gap-y-1 rounded-lg border border-line bg-canvas px-4 py-3 text-sm text-ink-body">
        <KeyRound className="mt-0.5 size-4 shrink-0 text-ink-muted" aria-hidden />
        <p className="min-w-0 flex-1">
          Runs on {isAdmin ? "the company's" : "your"} own OpenAI key. No connects used.
        </p>
        {keyLink}
      </div>
    );
  }

  if (!connects.enough && !shortageShownAbove) {
    const needed = connects.minimum > 0 ? ` (minimum ${formatConnects(connects.minimum)})` : "";
    return (
      <FormAlert status="warning" title="Not enough connects">
        <span className="block">
          Balance: {formatConnects(connects.balance)}{needed}. The chat is paused until you top up.
        </span>
        {(buy || keyLink) && (
          <span className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
            {buy}
            {keyLink}
          </span>
        )}
      </FormAlert>
    );
  }

  return (
    <div className="flex flex-wrap items-start gap-x-3 gap-y-1 rounded-lg border border-line bg-canvas px-4 py-3 text-sm text-ink-body">
      <Coins className="mt-0.5 size-4 shrink-0 text-ink-muted" aria-hidden />
      <p className="min-w-0 flex-1">
        Uses connects for replies and learning. Balance:{" "}
        <span className="font-medium text-ink">{formatConnects(connects.balance)}</span>
      </p>
      {buy}
      {keyLink}
    </div>
  );
}
