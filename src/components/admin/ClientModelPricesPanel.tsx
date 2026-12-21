import { useState } from "react";
import { Button } from "@heroui/react";
import CommonModal from "../ui/AppModal.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import ModelPricesTable from "./ModelPricesTable.tsx";
import { useModelPrices } from "./use-model-prices.ts";

/** Super Admin: AI model prices of one company; the list opens in a modal. */
export default function ClientModelPricesPanel({ clientId }: { clientId: string }) {
  const state = useModelPrices({ clientId });
  const { prices, loadError, saving, feedback, changedCount } = state;
  const [open, setOpen] = useState(false);
  const custom = prices?.filter(
    (price) => price.inputPerMillion !== price.defaultInputPerMillion || price.outputPerMillion !== price.defaultOutputPerMillion,
  );

  function close() {
    state.discard();
    setOpen(false);
  }

  return (
    <section className="rounded-xl border border-line bg-surface p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 max-w-2xl">
          <h2 className="text-base font-semibold text-ink">Company model prices</h2>
          <p className="mt-1 text-sm text-ink-body">What this company's AI use is priced at. Models without their own price follow the platform price.</p>
          {custom && (
            <dl className="mt-3 text-sm">
              <div className="flex gap-2">
                <dt className="w-24 shrink-0 text-ink-muted">Own price</dt>
                <dd className="text-ink">{custom.map((price) => price.label).join(", ") || "None"}</dd>
              </div>
            </dl>
          )}
        </div>
        <Button size="sm" variant="outline" onPress={() => setOpen(true)} isDisabled={!prices}>
          Manage prices
        </Button>
      </div>
      {loadError && (
        <div className="mt-4 max-w-2xl">
          <FormAlert status="danger">{loadError}</FormAlert>
        </div>
      )}
      <CommonModal
        isOpen={open && prices !== null}
        onClose={close}
        // A stray click outside must not lose typed prices.
        enableBackdropClose={changedCount === 0}
        size="lg"
        title="Company model prices"
        subtitle="US dollars per 1 million tokens for this company. A model left at the platform price follows the platform price."
        subtitleClassName="whitespace-normal!"
        // The column headings stick to the very top while scrolling.
        bodyWrapperClass="pt-0!"
        primaryAction={{
          label: changedCount > 0 ? `Save ${changedCount} ${changedCount === 1 ? "change" : "changes"}` : "Save prices",
          onPress: async () => {
            if (await state.save()) setOpen(false);
          },
          isPending: saving,
          isDisabled: changedCount === 0,
        }}
        secondaryAction={{ label: "Cancel", onPress: close }}
      >
        {feedback?.status === "danger" && (
          <div className="pt-4">
            <FormAlert status="danger">{feedback.message}</FormAlert>
          </div>
        )}
        {prices && <ModelPricesTable prices={prices} state={state} forCompany />}
      </CommonModal>
    </section>
  );
}
