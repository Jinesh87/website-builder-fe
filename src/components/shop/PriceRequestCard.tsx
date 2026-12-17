import { useState } from "react";
import { Label, Switch } from "@heroui/react";
import { errorMessage } from "../../api/http.ts";
import { websitesApi, type PriceRequestLabel, type WebsiteDetail } from "../../api/websites.ts";
import FormAlert from "../ui/FormAlert.tsx";

const LABELS: { id: PriceRequestLabel; text: string }[] = [
  { id: "request", text: "Request a price" },
  { id: "enquire", text: "Enquire now" },
  { id: "quote", text: "Request a quote" },
];

/**
 * Shop → Settings: hide prices on the live site and show "Request a price" (or "Enquire now") instead of
 * Add to cart. Requests arrive in Enquiries. Each product can still choose to always show or always hide.
 */
export default function PriceRequestCard({
  website,
  onChange,
}: {
  website: WebsiteDetail;
  onChange: (website: WebsiteDetail) => void;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const on = website.shopPriceRequest === true;
  const label: PriceRequestLabel = website.shopPriceRequestLabel ?? "request";

  async function save(patch: { shopPriceRequest?: boolean; shopPriceRequestLabel?: PriceRequestLabel }) {
    setSaving(true);
    setError(null);
    try {
      onChange(await websitesApi.update(website.id, patch));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-xl border border-line bg-surface p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="text-base font-semibold text-ink">Request a price</h2>
          <p className="mt-1 text-sm text-ink-body">
            Hide prices on the website and show a button instead of Add to cart. Customers send their name, phone and
            a message, and it arrives in Enquiries for you to reply. To do this for only some products, leave it off and
            choose “Request a price” in those products’ settings.
          </p>
        </div>
        <Switch isSelected={on} onChange={(next) => void save({ shopPriceRequest: next })} isDisabled={saving}>
          <Switch.Content>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            <Label className="text-sm text-ink">{on ? "Prices hidden" : "Prices shown"}</Label>
          </Switch.Content>
        </Switch>
      </div>
      <fieldset className="mt-4">
        <legend className="text-sm font-medium text-ink">Button text</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {LABELS.map((option) => (
            <button
              key={option.id}
              type="button"
              disabled={saving}
              aria-pressed={label === option.id}
              onClick={() => label !== option.id && void save({ shopPriceRequestLabel: option.id })}
              className={`rounded-lg border px-3 py-1.5 text-sm transition-colors ${
                label === option.id ? "border-ink bg-ink text-white" : "border-line text-ink hover:border-ink-muted"
              }`}
            >
              {option.text}
            </button>
          ))}
        </div>
        <p className="mt-1.5 text-xs text-ink-muted">Used on every product whose price is hidden.</p>
      </fieldset>
      {error && (
        <div className="mt-4">
          <FormAlert status="danger">{error}</FormAlert>
        </div>
      )}
    </section>
  );
}
