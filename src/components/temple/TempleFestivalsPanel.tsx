import { Button, Spinner } from "@heroui/react";
import { Plus, Trash2 } from "lucide-react";
import { TEMPLE_FESTIVALS_MAX, templeContentApi, type TempleFestival } from "../../api/temple-content.ts";
import type { WebsiteDetail } from "../../api/websites.ts";
import FormAlert from "../ui/FormAlert.tsx";
import { ImageField } from "../institute/institute-fields.tsx";
import { useFestivalSevas } from "./useFestivalSevas.ts";
import { useSavedList } from "./useSavedList.ts";

const inputClass =
  "h-9 w-full rounded-lg border border-ed-border bg-surface px-3 text-sm text-ink placeholder:text-ink-muted/50 shadow-ed-xs focus:border-ed-accent focus:outline-none focus:ring-2 focus:ring-ed-accent/15";
const labelClass = "grid gap-1 text-xs font-medium text-ink";

function today() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function daysTo(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  const [ty, tm, td] = today().split("-").map(Number);
  return Math.round((Date.UTC(y!, m! - 1, d!) - Date.UTC(ty!, tm! - 1, td!)) / 86_400_000);
}

/** Shop → Festivals (Temple Connect): the festival calendar and the "Next festival" countdown on Home. */
export default function TempleFestivalsPanel({ website }: { website: WebsiteDetail }) {
  const api = templeContentApi(website.id);
  const list = useSavedList<TempleFestival>(api.festivals, api.saveFestivals, website.id);
  const { draft } = list;
  const sevas = useFestivalSevas(website.id);

  if (!draft) return list.error ? <FormAlert status="danger">{list.error}</FormAlert> : <Spinner size="sm" />;

  const missing = draft.some((f) => !f.date || !f.name.trim());
  const upcoming = draft.filter((f) => f.date && daysTo(f.endDate || f.date) >= 0).sort((a, b) => a.date.localeCompare(b.date));
  const next = upcoming[0];

  return (
    <div className="max-w-3xl space-y-4">
      <section className="rounded-xl border border-line bg-surface p-6">
        <h2 className="text-base font-semibold text-ink">Festivals</h2>
        <p className="mt-1 text-sm text-ink-body">
          The list on the Festivals page and the “Next festival” countdown on Home. The countdown always shows the nearest
          coming festival and counts the days by itself; festivals whose date has passed leave the site automatically.
        </p>
        <p className="mt-3 rounded-lg bg-canvas px-3 py-2 text-sm text-ink">
          {next ? (
            <>
              Home countdown now: <b>{next.name || "(no name)"}</b> · {daysTo(next.date) < 0 ? "on now" : daysTo(next.date) === 0 ? "today" : `${daysTo(next.date)} days to go`}
            </>
          ) : (
            "No coming festival: the countdown is hidden on Home."
          )}
        </p>
      </section>

      {draft.map((festival, index) => {
        const past = Boolean(festival.date) && daysTo(festival.endDate || festival.date) < 0;
        return (
          <section key={index} className={`space-y-3 rounded-xl border border-line bg-surface p-5 ${past ? "opacity-60" : ""}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-ink">
                {festival.name || "New festival"}
                {past && <span className="ml-2 rounded bg-canvas px-1.5 py-0.5 text-xs font-normal text-ink-muted">Past · hidden on the site</span>}
              </span>
              <button
                type="button"
                aria-label={`Remove ${festival.name || "festival"}`}
                onClick={() => list.change(draft.filter((_, i) => i !== index))}
                className="grid size-8 place-items-center rounded-md text-ink-muted hover:bg-canvas hover:text-ed-danger"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <label className={labelClass}>
                Date (first day)
                <input type="date" className={inputClass} value={festival.date} onChange={(e) => list.edit(index, { date: e.target.value })} />
              </label>
              <label className={labelClass}>
                Last day (only if several days)
                <input
                  type="date"
                  className={inputClass}
                  min={festival.date || undefined}
                  value={festival.endDate ?? ""}
                  onChange={(e) => list.edit(index, { endDate: e.target.value })}
                />
              </label>
              <label className={labelClass}>
                Festival name
                <input className={inputClass} maxLength={120} value={festival.name} placeholder="Mandala Pooja" onChange={(e) => list.edit(index, { name: e.target.value })} />
              </label>
            </div>
            <label className={labelClass}>
              Description
              <textarea
                className={`${inputClass} h-auto min-h-16 py-2`}
                maxLength={300}
                value={festival.description}
                placeholder="Close of the 41-day Mandala season with special poojas and Bhagavathi Seva."
                onChange={(e) => list.edit(index, { description: e.target.value })}
              />
            </label>
            <ImageField
              clientId={website.clientId}
              websiteId={website.id}
              value={{ mediaId: null, url: festival.image ?? "" }}
              onChange={(image) => list.edit(index, { image: image.url })}
            />
            <label className={labelClass}>
              Sponsors (one per line; leave empty for none)
              <textarea
                className={`${inputClass} h-auto min-h-16 py-2`}
                value={(festival.sponsors ?? []).join("\n")}
                placeholder={"Day 1 – Sri Raman Nair & family\nAnnadanam – Sreedevi Textiles"}
                onChange={(e) => list.edit(index, { sponsors: e.target.value.split("\n").slice(0, 30) })}
              />
            </label>
            <label className={labelClass}>
              Button text (leave empty for no button)
              <input className={inputClass} maxLength={40} value={festival.button} placeholder="Sponsor ₹5,001" onChange={(e) => list.edit(index, { button: e.target.value })} />
            </label>
            <label className={labelClass}>
              What the Sponsor button adds to the cart (its price is charged; add more in Shop → Products, category Festival sevas)
              <select className={inputClass} value={festival.product ?? ""} onChange={(e) => list.edit(index, { product: e.target.value })}>
                <option value="">Nothing: the button just opens the Festival sevas list</option>
                {festival.product && !sevas.includes(festival.product) ? <option value={festival.product}>{festival.product} (not found)</option> : null}
                {sevas.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
              <span className="font-normal text-ink-muted">
                To let devotees sponsor it every year (pay all now or each year), open this product in Shop → Products → Settings and turn on “Allow monthly / yearly booking”.
              </span>
            </label>
          </section>
        );
      })}

      <Button
        size="sm"
        variant="secondary"
        isDisabled={draft.length >= TEMPLE_FESTIVALS_MAX}
        onPress={() => list.change([...draft, { date: "", endDate: "", name: "", description: "", button: "", product: "", image: "", sponsors: [] }])}
      >
        <Plus className="size-4" /> Add a festival
      </Button>

      {list.error && <FormAlert status="danger">{list.error}</FormAlert>}
      {list.done && !list.dirty && <FormAlert status="success">Saved. The Festivals page and the Home countdown show the new list.</FormAlert>}
      {missing && <p className="text-sm text-ed-danger">Every festival needs a date and a name.</p>}
      <div className="flex gap-2">
        <Button onPress={list.submit} isDisabled={!list.dirty || missing || list.saving} isPending={list.saving}>
          Save festivals
        </Button>
        <Button variant="ghost" isDisabled={!list.dirty || list.saving} onPress={list.discard}>
          Discard changes
        </Button>
      </div>
    </div>
  );
}
