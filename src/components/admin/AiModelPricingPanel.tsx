import type { FormEvent } from "react";
import { Button, Spinner } from "@heroui/react";
import { DollarSign } from "lucide-react";
import FormAlert from "../ui/FormAlert.tsx";
import ModelPricesTable from "./ModelPricesTable.tsx";
import { useModelPrices } from "./use-model-prices.ts";

/** Settings: the platform's USD price per 1M tokens. One company's prices are in ClientModelPricesPanel. */
export default function AiModelPricingPanel({ onSaved }: { onSaved?: () => void }) {
  const state = useModelPrices({ onSaved });
  const { prices, loadError, saving, feedback, changedCount } = state;

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void state.save();
  }

  return (
    <form onSubmit={handleSave} noValidate className="rounded-xl border border-line bg-surface p-6 shadow-xs">
      <div className="flex items-center gap-2.5">
        <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
          <DollarSign className="size-5" aria-hidden />
        </div>
        <div>
          <h2 className="text-base font-semibold text-ink">Model prices</h2>
          <p className="text-xs text-ink-muted">
            US dollars per 1 million tokens. Used for AI cost estimates across the platform.
          </p>
        </div>
      </div>

      {loadError && (
        <div className="mt-5">
          <FormAlert status="danger">{loadError}</FormAlert>
        </div>
      )}

      {!prices && !loadError && (
        <div className="grid place-items-center py-12">
          <Spinner aria-label="Loading model prices" />
        </div>
      )}

      {prices && (
        <>
          <div className="mt-5 overflow-x-auto">
            <ModelPricesTable prices={prices} state={state} />
          </div>

          {feedback && (
            <div className="mt-4">
              <FormAlert status={feedback.status}>{feedback.message}</FormAlert>
            </div>
          )}

          <div className="mt-5 flex items-center gap-3">
            <Button type="submit" isPending={saving} isDisabled={changedCount === 0}>
              Save prices
            </Button>
            {changedCount > 0 && (
              <span className="text-xs text-ink-muted">
                {changedCount} {changedCount === 1 ? "model" : "models"} changed
              </span>
            )}
          </div>
        </>
      )}
    </form>
  );
}
