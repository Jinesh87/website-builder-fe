import { useEffect, useState } from "react";
import { adminAiApi, type AiModelPrice, type AiModelPriceInput } from "../../api/admin-ai.ts";
import { adminClientsApi } from "../../api/admin-clients.ts";
import { errorMessage } from "../../api/http.ts";

type PriceFeedback = { status: "success" | "danger"; message: string } | null;
export type PriceDraft = Record<string, { input: string; output: string }>;
export type PriceDraftErrors = Record<string, { input?: string; output?: string }>;

const USD_PATTERN = /^\d{1,6}(\.\d{1,4})?$/;

function toDraft(prices: AiModelPrice[]): PriceDraft {
  return Object.fromEntries(
    prices.map((price) => [price.id, { input: String(price.inputPerMillion), output: String(price.outputPerMillion) }]),
  );
}

function priceError(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return "Required";
  return USD_PATTERN.test(trimmed) ? undefined : "Up to 4 decimals";
}

type Options = {
  /** When set, these prices apply only to this company and fall back to the platform prices. */
  clientId?: string;
  onSaved?: () => void;
};

/** AI model prices (USD per 1M tokens) and the edits to them, for the platform or one company. */
export function useModelPrices({ clientId, onSaved }: Options = {}) {
  const [prices, setPrices] = useState<AiModelPrice[] | null>(null);
  const [draft, setDraft] = useState<PriceDraft>({});
  const [errors, setErrors] = useState<PriceDraftErrors>({});
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<PriceFeedback>(null);

  function apply(loaded: AiModelPrice[]) {
    setPrices(loaded);
    setDraft(toDraft(loaded));
    setErrors({});
  }

  useEffect(() => {
    const load = clientId ? adminClientsApi.aiPrices(clientId) : adminAiApi.pricing();
    load.then(apply).catch((err: unknown) => setLoadError(errorMessage(err)));
  }, [clientId]);

  function update(modelId: string, side: "input" | "output", value: string) {
    setDraft((current) => ({ ...current, [modelId]: { ...current[modelId], [side]: value } }));
    setErrors((current) => ({ ...current, [modelId]: { ...current[modelId], [side]: undefined } }));
    setFeedback(null);
  }

  function resetToDefault(price: AiModelPrice) {
    setDraft((current) => ({
      ...current,
      [price.id]: { input: String(price.defaultInputPerMillion), output: String(price.defaultOutputPerMillion) },
    }));
    setErrors((current) => ({ ...current, [price.id]: {} }));
    setFeedback(null);
  }

  const changed = (prices ?? []).filter((price) => {
    const row = draft[price.id];
    return row && (Number(row.input) !== price.inputPerMillion || Number(row.output) !== price.outputPerMillion);
  });

  /** Drops edits that aren't saved. */
  function discard() {
    if (prices) apply(prices);
    setFeedback(null);
  }

  /** True when saved; otherwise `errors` or `feedback` say why. */
  async function save(): Promise<boolean> {
    if (!prices) return false;
    const nextErrors: PriceDraftErrors = Object.fromEntries(
      prices.map((price) => [price.id, { input: priceError(draft[price.id].input), output: priceError(draft[price.id].output) }]),
    );
    setErrors(nextErrors);
    setFeedback(null);
    if (Object.values(nextErrors).some((row) => row.input || row.output)) return false;

    setSaving(true);
    try {
      const input: AiModelPriceInput[] = prices.map((price) => ({
        modelId: price.id,
        inputPerMillion: Number(draft[price.id].input),
        outputPerMillion: Number(draft[price.id].output),
      }));
      const saved = clientId ? await adminClientsApi.updateAiPrices(clientId, input) : await adminAiApi.updatePricing(input);
      apply(saved);
      setFeedback({ status: "success", message: "Model prices saved." });
      onSaved?.();
      return true;
    } catch (err) {
      setFeedback({ status: "danger", message: errorMessage(err) });
      return false;
    } finally {
      setSaving(false);
    }
  }

  return { prices, draft, errors, loadError, saving, feedback, changedCount: changed.length, update, resetToDefault, discard, save };
}

export type ModelPrices = ReturnType<typeof useModelPrices>;
