import { useEffect, useState } from "react";
import { KeyRound } from "lucide-react";
import { accountAiKeyApi, type ClientAiKey } from "../../api/ai-key.ts";
import { useScrollToHash } from "../../hooks/use-scroll-to-hash.ts";
import OpenAiKeyForm from "../ai/OpenAiKeyForm.tsx";

/** Linked from the AI Chatbot tab: `/account#openai-key`. */
export const OWN_AI_KEY_ANCHOR = "openai-key";

/** Account settings → AI: the company's own OpenAI key. Shown only when a Super Admin has allowed it. */
export default function OwnAiKeySection() {
  const [aiKey, setAiKey] = useState<ClientAiKey | null>(null);

  useEffect(() => {
    let cancelled = false;
    accountAiKeyApi
      .get()
      .then((loaded) => !cancelled && setAiKey(loaded))
      // Not allowed or not loaded: the section just doesn't show.
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  useScrollToHash(OWN_AI_KEY_ANCHOR, Boolean(aiKey?.available));

  if (!aiKey?.available) return null;

  return (
    <section id={OWN_AI_KEY_ANCHOR} className="mt-8 scroll-mt-6 rounded-xl border border-line bg-surface p-6 shadow-xs">
      <div className="flex items-center gap-2.5">
        <div className="flex size-9 items-center justify-center rounded-lg bg-brand-soft text-brand">
          <KeyRound className="size-5" aria-hidden />
        </div>
        <div>
          <h2 className="text-base font-semibold text-ink">Your own OpenAI key</h2>
          <p className="text-xs text-ink-muted">
            With your own key, all AI features (website building, editor assistant, SEO, translations, images and the
            website chatbot) run on your OpenAI account. OpenAI bills you directly and no connects are used. If OpenAI
            rejects the key or your account runs out of credit, AI stops with an error until you fix it.
          </p>
        </div>
      </div>
      <div className="mt-5">
        <OpenAiKeyForm value={aiKey} onChange={setAiKey} onSave={accountAiKeyApi.save} onRemove={accountAiKeyApi.remove} />
      </div>
    </section>
  );
}
