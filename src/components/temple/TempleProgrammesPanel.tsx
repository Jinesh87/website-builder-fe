import { Button, Spinner } from "@heroui/react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { TEMPLE_PROGRAMMES_MAX, templeContentApi, type TempleProgramme } from "../../api/temple-content.ts";
import type { WebsiteDetail } from "../../api/websites.ts";
import FormAlert from "../ui/FormAlert.tsx";
import { useSavedList } from "./useSavedList.ts";

const inputClass =
  "h-9 w-full rounded-lg border border-ed-border bg-surface px-3 text-sm text-ink placeholder:text-ink-muted/50 shadow-ed-xs focus:border-ed-accent focus:outline-none focus:ring-2 focus:ring-ed-accent/15";
const labelClass = "grid gap-1 text-xs font-medium text-ink";
const iconButton = "grid size-8 place-items-center rounded-md text-ink-muted hover:bg-canvas hover:text-ink disabled:opacity-30";

const figure = (p: TempleProgramme) =>
  `${p.done.toLocaleString("en-IN")} of ${p.target.toLocaleString("en-IN")}${p.unit.trim() ? ` ${p.unit.trim()}` : ""}`;
const percent = (p: TempleProgramme) => (p.target > 0 ? Math.min(100, Math.round((p.done / p.target) * 100)) : 0);

/** Shop → Community programmes (Temple Connect): the CSR progress cards on the Donate page. */
export default function TempleProgrammesPanel({ website }: { website: WebsiteDetail }) {
  const api = templeContentApi(website.id);
  const list = useSavedList<TempleProgramme>(api.programmes, api.saveProgrammes, website.id);
  const { draft } = list;

  if (!draft) return list.error ? <FormAlert status="danger">{list.error}</FormAlert> : <Spinner size="sm" />;

  const missing = draft.some((p) => !p.title.trim());
  const number = (value: string) => Math.max(0, Number(value) || 0);

  return (
    <div className="max-w-3xl space-y-4">
      <section className="rounded-xl border border-line bg-surface p-6">
        <h2 className="text-base font-semibold text-ink">Community programmes</h2>
        <p className="mt-1 text-sm text-ink-body">
          The progress cards on the Donate &amp; CSR page. Update “Done” as the work goes on: the bar and the figures on the
          site follow it.
        </p>
      </section>

      {draft.map((programme, index) => (
        <section key={index} className="space-y-3 rounded-xl border border-line bg-surface p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-ink">{programme.title || "New programme"}</span>
            <div className="flex">
              <button type="button" className={iconButton} aria-label="Move up" disabled={index === 0} onClick={() => list.move(index, -1)}>
                <ArrowUp className="size-4" />
              </button>
              <button type="button" className={iconButton} aria-label="Move down" disabled={index === draft.length - 1} onClick={() => list.move(index, 1)}>
                <ArrowDown className="size-4" />
              </button>
              <button
                type="button"
                className={`${iconButton} hover:text-ed-danger`}
                aria-label={`Remove ${programme.title || "programme"}`}
                onClick={() => list.change(draft.filter((_, i) => i !== index))}
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={labelClass}>
              Programme
              <input className={inputClass} maxLength={80} value={programme.title} placeholder="Annadanam" onChange={(e) => list.edit(index, { title: e.target.value })} />
            </label>
            <label className={labelClass}>
              Description
              <input
                className={inputClass}
                maxLength={200}
                value={programme.description}
                placeholder="Free noon meal for devotees and families in need."
                onChange={(e) => list.edit(index, { description: e.target.value })}
              />
            </label>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className={labelClass}>
              Done
              <input type="number" min={0} className={inputClass} value={programme.done} onChange={(e) => list.edit(index, { done: number(e.target.value) })} />
            </label>
            <label className={labelClass}>
              Target
              <input type="number" min={0} className={inputClass} value={programme.target} onChange={(e) => list.edit(index, { target: number(e.target.value) })} />
            </label>
            <label className={labelClass}>
              Unit
              <input className={inputClass} maxLength={60} value={programme.unit} placeholder="meals this month" onChange={(e) => list.edit(index, { unit: e.target.value })} />
            </label>
          </div>
          <div>
            <div className="h-2.5 overflow-hidden rounded-full bg-canvas">
              <div className="h-full rounded-full bg-emerald-700" style={{ width: `${percent(programme)}%` }} />
            </div>
            <p className="mt-1 text-xs text-ink-muted">
              On the site: “{figure(programme)}” · {percent(programme)}%
            </p>
          </div>
        </section>
      ))}

      <Button
        size="sm"
        variant="secondary"
        isDisabled={draft.length >= TEMPLE_PROGRAMMES_MAX}
        onPress={() => list.change([...draft, { title: "", description: "", done: 0, target: 100, unit: "" }])}
      >
        <Plus className="size-4" /> Add a programme
      </Button>

      {list.error && <FormAlert status="danger">{list.error}</FormAlert>}
      {list.done && !list.dirty && <FormAlert status="success">Saved. The Donate page shows the new figures.</FormAlert>}
      {missing && <p className="text-sm text-ed-danger">Every programme needs a name.</p>}
      <div className="flex gap-2">
        <Button onPress={list.submit} isDisabled={!list.dirty || missing || list.saving} isPending={list.saving}>
          Save programmes
        </Button>
        <Button variant="ghost" isDisabled={!list.dirty || list.saving} onPress={list.discard}>
          Discard changes
        </Button>
      </div>
    </div>
  );
}
