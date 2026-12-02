import { useState } from "react";
import { Label, Switch } from "@heroui/react";
import { errorMessage } from "../../api/http.ts";
import { websitesApi, type WebsiteDetail } from "../../api/websites.ts";
import FormAlert from "../ui/FormAlert.tsx";

/**
 * Shop → Settings: whether the live site shows how many are left ("8 left", "12 in stock") or just says
 * the product is available. Shoppers still can't add more than what is left either way.
 */
export default function StockCountCard({
  website,
  onChange,
}: {
  website: WebsiteDetail;
  onChange: (website: WebsiteDetail) => void;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const on = website.shopShowStockCount !== false;

  async function toggle(shopShowStockCount: boolean) {
    setSaving(true);
    setError(null);
    try {
      onChange(await websitesApi.update(website.id, { shopShowStockCount }));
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
          <h2 className="text-base font-semibold text-ink">Stock count on the site</h2>
          <p className="mt-1 text-sm text-ink-body">
            Show shoppers how many are left, e.g. “8 left” or “12 in stock”. Turn it off to just show “Available” /
            “In stock” without the number. Shoppers still can’t order more than you have.
          </p>
        </div>
        <Switch isSelected={on} onChange={(next) => void toggle(next)} isDisabled={saving}>
          <Switch.Content>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            <Label className="text-sm text-ink">{on ? "Showing stock count" : "Stock count hidden"}</Label>
          </Switch.Content>
        </Switch>
      </div>
      {error && (
        <div className="mt-4">
          <FormAlert status="danger">{error}</FormAlert>
        </div>
      )}
    </section>
  );
}
