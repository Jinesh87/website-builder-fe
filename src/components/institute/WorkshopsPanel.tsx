import { Button, Spinner } from "@heroui/react";
import { ExternalLink, Plus, Trash2 } from "lucide-react";
import { INSTITUTE_WORKSHOPS_MAX, emptyWorkshop, instituteApi, type InstituteWorkshop } from "../../api/institute.ts";
import type { WebsiteDetail } from "../../api/websites.ts";
import { getLiveSiteUrl } from "../../utils/live-url.ts";
import { useSavedList } from "../temple/useSavedList.ts";
import FormAlert from "../ui/FormAlert.tsx";
import { ImageField, NumberField, TextField, areaClass, labelClass } from "./institute-fields.tsx";

function today() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

/** Shop → Workshops (institute templates): workshops & events with their own page and online seat booking. */
export default function WorkshopsPanel({ website }: { website: WebsiteDetail }) {
  const api = instituteApi(website.id);
  const list = useSavedList<InstituteWorkshop>(api.workshops, api.saveWorkshops, website.id);
  const liveUrl = website.publishedAt ? getLiveSiteUrl(website.subdomain, website.customDomain) : null;
  const { draft } = list;

  if (!draft) return list.error ? <FormAlert status="danger">{list.error}</FormAlert> : <Spinner size="sm" />;

  const missing = draft.some((w) => !w.date || !w.name.trim());
  const now = today();

  return (
    <div className="max-w-3xl space-y-4">
      <section className="rounded-xl border border-line bg-surface p-6">
        <h2 className="text-base font-semibold text-ink">Workshops &amp; events</h2>
        <p className="mt-1 text-sm text-ink-body">
          Each workshop shows on the Workshops page and Home (the next three), with its own page where people book seats and
          pay the fee online. Seats go down as people book; workshops whose date has passed leave the site by themselves.
          Saved workshops are listed by date.
        </p>
      </section>

      {draft.map((workshop, index) => {
        const past = Boolean(workshop.date) && workshop.date < now;
        const set = (patch: Partial<InstituteWorkshop>) => list.edit(index, patch);
        return (
          <section key={index} className={`space-y-3 rounded-xl border border-line bg-surface p-5 ${past ? "opacity-60" : ""}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-ink">
                {workshop.name || "New workshop"}
                {past && <span className="ml-2 rounded bg-canvas px-1.5 py-0.5 text-xs font-normal text-ink-muted">Past · hidden on the site</span>}
              </span>
              <span className="flex items-center">
                {workshop.id && liveUrl && !past && (
                  <a
                    href={`${liveUrl}/workshop-${workshop.id}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open the ${workshop.name} page`}
                    className="grid size-8 place-items-center rounded-md text-ink-muted hover:bg-canvas hover:text-ink"
                  >
                    <ExternalLink className="size-4" />
                  </a>
                )}
                <button
                  type="button"
                  aria-label={`Remove ${workshop.name || "workshop"}`}
                  onClick={() => list.change(draft.filter((_, i) => i !== index))}
                  className="grid size-8 place-items-center rounded-md text-ink-muted hover:bg-canvas hover:text-ed-danger"
                >
                  <Trash2 className="size-4" />
                </button>
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField label="Workshop name" value={workshop.name} max={120} placeholder="Saree Draping Styles" onChange={(name) => set({ name })} />
              <TextField label="Date" type="date" value={workshop.date} onChange={(date) => set({ date })} />
              <TextField label="Time" value={workshop.time} max={40} placeholder="10:00 am" onChange={(time) => set({ time })} />
              <TextField label="Duration" value={workshop.duration} max={40} placeholder="3 hours" onChange={(duration) => set({ duration })} />
              <NumberField label="Fee per seat (₹)" value={workshop.fee} onChange={(fee) => set({ fee })} />
              <NumberField label="Seats left" value={workshop.seats} max={9999} onChange={(seats) => set({ seats })} />
              <TextField label="Instructor" value={workshop.instructor} max={120} placeholder="Atelier faculty" onChange={(instructor) => set({ instructor })} />
            </div>
            <label className={labelClass}>
              Description
              <textarea className={areaClass} maxLength={2000} value={workshop.description} onChange={(e) => set({ description: e.target.value })} />
            </label>
            <ImageField clientId={website.clientId} websiteId={website.id} value={workshop.image} onChange={(image) => set({ image })} />
          </section>
        );
      })}

      <Button size="sm" variant="secondary" isDisabled={draft.length >= INSTITUTE_WORKSHOPS_MAX} onPress={() => list.change([...draft, emptyWorkshop()])}>
        <Plus className="size-4" /> Add a workshop
      </Button>

      {list.error && <FormAlert status="danger">{list.error}</FormAlert>}
      {list.done && !list.dirty && <FormAlert status="success">Saved. The website shows the workshops now.</FormAlert>}
      {missing && <p className="text-sm text-ed-danger">Every workshop needs a name and a date.</p>}
      <div className="flex gap-2">
        <Button onPress={list.submit} isDisabled={!list.dirty || missing || list.saving} isPending={list.saving}>
          Save workshops
        </Button>
        <Button variant="ghost" isDisabled={!list.dirty || list.saving} onPress={list.discard}>
          Discard changes
        </Button>
      </div>
    </div>
  );
}
