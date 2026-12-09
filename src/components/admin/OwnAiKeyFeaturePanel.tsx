import { useEffect, useMemo, useState } from "react";
import { adminAiKeyApi, type ClientAiKey } from "../../api/ai-key.ts";
import { useScrollToHash } from "../../hooks/use-scroll-to-hash.ts";
import { OWN_AI_KEY_ANCHOR } from "../account/OwnAiKeySection.tsx";
import OpenAiKeyForm from "../ai/OpenAiKeyForm.tsx";
import FeatureSwitchPanel from "./FeatureSwitchPanel.tsx";

/** Super Admin: lets a company use its own OpenAI key, and sets or removes the key for them. */
export default function OwnAiKeyFeaturePanel({ clientId }: { clientId: string }) {
  const api = useMemo(() => adminAiKeyApi(clientId), [clientId]);
  const [aiKey, setAiKey] = useState<ClientAiKey | null>(null);

  useEffect(() => {
    let cancelled = false;
    api
      .get()
      .then((loaded) => !cancelled && setAiKey(loaded))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [api]);

  useScrollToHash(OWN_AI_KEY_ANCHOR, Boolean(aiKey));

  if (!aiKey) return null;

  return (
    <div id={OWN_AI_KEY_ANCHOR} className="scroll-mt-6">
      <FeatureSwitchPanel
        title="Own OpenAI key"
        description="Allow this company to use its own OpenAI key. All its AI then runs on that key, OpenAI bills the company directly and no connects are used. If the key stops working, AI shows an error instead of using the platform key. Turning this off keeps a saved key but goes back to the platform key and connects."
        label="Own OpenAI key available for this company"
        isSelected={aiKey.available}
        onToggle={async (value) => setAiKey(await api.setAvailable(value))}
      >
        {aiKey.available && (
          <div className="mt-5 max-w-2xl">
            <OpenAiKeyForm value={aiKey} onChange={setAiKey} onSave={api.save} onRemove={api.remove} whose="the company's" />
          </div>
        )}
      </FeatureSwitchPanel>
    </div>
  );
}
