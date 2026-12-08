import { Coins, KeyRound } from "lucide-react";
import { Link } from "react-router-dom";
import type { ChatbotOverview } from "../../api/chatbot.ts";
import { formatConnects } from "../../api/wallet.ts";
import { useAuth } from "../../auth/auth-context.ts";
import FormAlert from "../ui/FormAlert.tsx";

/** Tells the owner the chatbot runs on connects (or their own OpenAI key), and warns when there aren't enough connects. */
export default function ChatbotConnectsNotice({ connects }: { connects: ChatbotOverview["connects"] }) {
  const { user } = useAuth();
  const isAdmin = user?.role === "SUPER_ADMIN";
  const whose = isAdmin ? "This company's" : "Your";
  const buy = !isAdmin && (
    <Link to="/connects" className="inline-flex items-center gap-1 font-semibold underline-offset-2 hover:underline">
      <Coins className="size-3.5" aria-hidden />
      Buy connects
    </Link>
  );

  if (connects.ownKey) {
    return (
      <div className="flex items-start gap-3 rounded-lg border border-line bg-canvas px-4 py-3 text-sm text-ink-body">
        <KeyRound className="mt-0.5 size-4 shrink-0 text-ink-muted" aria-hidden />
        <p className="min-w-0 flex-1">
          The AI chatbot uses {isAdmin ? "this company's" : "your"} own OpenAI key, so it doesn't use connects. OpenAI
          bills {isAdmin ? "the company" : "you"} directly for visitor replies and for learning the website.
        </p>
      </div>
    );
  }

  if (!connects.enough) {
    const needed = connects.minimum > 0 ? ` You need at least ${formatConnects(connects.minimum)} to use AI.` : "";
    return (
      <FormAlert status="warning" title="You need connects to use the AI chatbot">
        <span className="block">
          {whose} balance is {formatConnects(connects.balance)}.{needed} Until you buy more, the chat is paused for visitors
          and the assistant can't learn your website.
        </span>
        {buy && <span className="mt-1 block">{buy}</span>}
      </FormAlert>
    );
  }

  return (
    <div className="flex flex-wrap items-start gap-x-3 gap-y-1 rounded-lg border border-line bg-canvas px-4 py-3 text-sm text-ink-body">
      <Coins className="mt-0.5 size-4 shrink-0 text-ink-muted" aria-hidden />
      <p className="min-w-0 flex-1">
        The AI chatbot uses connects. Each visitor reply uses a small amount, and so does learning your website when you
        publish or change its knowledge. {whose} balance:{" "}
        <span className="font-medium text-ink">{formatConnects(connects.balance)}</span>.
      </p>
      {buy}
    </div>
  );
}
