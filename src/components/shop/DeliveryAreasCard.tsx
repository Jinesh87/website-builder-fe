import { useEffect, useState } from "react";
import { Button } from "@heroui/react";
import { errorMessage } from "../../api/http.ts";
import { websitesApi, type ShopDeliveryArea, type WebsiteDetail } from "../../api/websites.ts";
import FormAlert from "../ui/FormAlert.tsx";

const MAX_AREAS = 100;
const inputClass = "h-10 rounded-lg border border-ed-border bg-surface px-3 text-sm font-normal text-ink";

type AreaDraft = { name: string; pincode: string };

const toDrafts = (areas: ShopDeliveryArea[] | undefined): AreaDraft[] =>
  (areas ?? []).map((area) => ({ name: area.name, pincode: area.pincode ?? "" }));

/** Shop settings: the areas offered in the site's "Deliver to" picker (templates such as ARA Shops). */
export default function DeliveryAreasCard({
  website,
  onChange,
}: {
  website: WebsiteDetail;
  onChange: (website: WebsiteDetail) => void;
}) {
  const [areas, setAreas] = useState<AreaDraft[]>(() => toDrafts(website.shopDeliveryAreas));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => setAreas(toDrafts(website.shopDeliveryAreas)), [website.id, website.shopDeliveryAreas]);

  const update = (index: number, patch: Partial<AreaDraft>) =>
    setAreas((current) => current.map((area, i) => (i === index ? { ...area, ...patch } : area)));

  async function save() {
    setError(null);
    setMessage(null);
    const filled = areas.map((area) => ({ name: area.name.trim(), pincode: area.pincode.trim() })).filter((area) => area.name);
    if (filled.some((area) => area.pincode && !/^\d{6}$/.test(area.pincode))) {
      setError("PIN codes must be 6 digits.");
      return;
    }
    setSaving(true);
    try {
      onChange(
        await websitesApi.update(website.id, {
          shopDeliveryAreas: filled.map((area) => ({ name: area.name, ...(area.pincode ? { pincode: area.pincode } : {}) })),
        }),
      );
      setMessage(filled.length ? "Delivery areas saved." : "Delivery areas cleared. The site's area picker is off.");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-xl border border-line bg-surface p-6">
      <div className="max-w-2xl">
        <h2 className="text-base font-semibold text-ink">Delivery areas</h2>
        <p className="mt-1 text-sm text-ink-body">
          Areas you deliver to. On templates with a “Deliver to” button (like ARA Shops), shoppers pick their area or check
          their PIN code, and the site remembers it. Leave empty to turn the picker off.
        </p>
      </div>
      <div className="mt-5 max-w-xl space-y-2">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-medium text-ink">Areas</span>
          <Button
            size="sm"
            variant="outline"
            onPress={() => setAreas((current) => [...current, { name: "", pincode: "" }])}
            isDisabled={areas.length >= MAX_AREAS}
          >
            Add area
          </Button>
        </div>
        {areas.length === 0 && <p className="text-sm text-ink-body">No areas yet. Add one, e.g. Indiranagar, Bengaluru · 560038.</p>}
        {areas.map((area, index) => (
          <div key={index} className="flex flex-wrap items-center gap-2">
            <input
              aria-label="Area name"
              placeholder="Area, e.g. Indiranagar, Bengaluru"
              maxLength={80}
              value={area.name}
              onChange={(e) => update(index, { name: e.target.value })}
              className={`${inputClass} min-w-0 flex-1`}
            />
            <input
              aria-label="PIN code (optional)"
              placeholder="PIN code"
              inputMode="numeric"
              maxLength={6}
              value={area.pincode}
              onChange={(e) => update(index, { pincode: e.target.value.replace(/\D/g, "") })}
              className={`${inputClass} w-28`}
            />
            <Button size="sm" variant="outline" onPress={() => setAreas((current) => current.filter((_, i) => i !== index))}>
              Remove
            </Button>
          </div>
        ))}
        {error && <FormAlert status="danger">{error}</FormAlert>}
        {message && <FormAlert status="success">{message}</FormAlert>}
        <Button size="sm" onPress={() => void save()} isDisabled={saving}>
          {saving ? "Saving…" : "Save delivery areas"}
        </Button>
      </div>
    </section>
  );
}
