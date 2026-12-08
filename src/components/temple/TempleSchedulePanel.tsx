import { useEffect, useState } from "react";
import { Button, Spinner } from "@heroui/react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import { TEMPLE_SCHEDULE_MAX_ROWS, templeScheduleApi, type TempleSchedule, type TempleScheduleRow } from "../../api/temple-schedule.ts";
import type { WebsiteDetail } from "../../api/websites.ts";
import FormAlert from "../ui/FormAlert.tsx";
import TextInput from "../ui/TextInput.tsx";

const inputClass =
  "h-9 w-full rounded-lg border border-ed-border bg-surface px-3 text-sm text-ink placeholder:text-ink-muted/50 shadow-ed-xs focus:border-ed-accent focus:outline-none focus:ring-2 focus:ring-ed-accent/15";

const rowGrid = { gridTemplateColumns: "8rem minmax(0, 1fr) 6.5rem" };

const iconButton = "grid size-8 place-items-center rounded-md text-ink-muted hover:bg-canvas hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent";

/** Website → Temple schedule (Temple Connect sites): darshan hours and the daily pooja schedule on the live site. */
export default function TempleSchedulePanel({ website }: { website: WebsiteDetail }) {
  const [saved, setSaved] = useState<TempleSchedule | null>(null);
  const [draft, setDraft] = useState<TempleSchedule | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    templeScheduleApi(website.id)
      .get()
      .then((schedule) => {
        setSaved(schedule);
        setDraft(schedule);
      })
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [website.id]);

  if (!draft || !saved) return error ? <FormAlert status="danger">{error}</FormAlert> : <Spinner size="sm" />;

  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const missing = draft.rows.some((row) => !row.time.trim() || !row.name.trim());

  const patch = (change: Partial<TempleSchedule>) => {
    setDone(false);
    setDraft((current) => (current ? { ...current, ...change } : current));
  };
  const setRows = (rows: TempleScheduleRow[]) => patch({ rows });
  const editRow = (index: number, change: Partial<TempleScheduleRow>) =>
    setRows(draft.rows.map((row, i) => (i === index ? { ...row, ...change } : row)));
  const moveRow = (index: number, delta: -1 | 1) => {
    const rows = [...draft.rows];
    const [row] = rows.splice(index, 1);
    rows.splice(index + delta, 0, row!);
    setRows(rows);
  };

  async function save() {
    if (!draft) return;
    setSaving(true);
    setError(null);
    try {
      const next = await templeScheduleApi(website.id).update(draft);
      setSaved(next);
      setDraft(next);
      setDone(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-4">
      <section className="space-y-4 rounded-xl border border-line bg-surface p-6">
        <div>
          <h2 className="text-base font-semibold text-ink">Darshan hours</h2>
          <p className="mt-1 text-sm text-ink-body">Shown in the top bar on every page, after “Darshan today:”.</p>
        </div>
        <TextInput
          label="Darshan today"
          name="darshan"
          value={draft.darshan}
          onChange={(darshan) => patch({ darshan })}
          placeholder="5:00 am – 11:00 am · 5:00 pm – 8:00 pm"
        />
      </section>

      <section className="space-y-4 rounded-xl border border-line bg-surface p-6">
        <div>
          <h2 className="text-base font-semibold text-ink">Daily pooja schedule</h2>
          <p className="mt-1 text-sm text-ink-body">The timings table on the About page. Changes show on the live site as soon as you save.</p>
        </div>
        <TextInput label="Heading" name="title" value={draft.title} onChange={(title) => patch({ title })} placeholder="Daily pooja schedule" />

        <div className="space-y-2">
          <div style={rowGrid} className="grid gap-2 px-0.5 text-xs font-medium uppercase tracking-wide text-ink-muted">
            <span>Time</span>
            <span>Pooja / event</span>
            <span className="sr-only">Actions</span>
          </div>
          {draft.rows.map((row, index) => (
            <div key={index} style={rowGrid} className="grid items-center gap-2">
              <input
                className={inputClass}
                aria-label={`Time, line ${index + 1}`}
                value={row.time}
                maxLength={40}
                placeholder="4:30 am"
                onChange={(event) => editRow(index, { time: event.target.value })}
              />
              <input
                className={inputClass}
                aria-label={`Pooja, line ${index + 1}`}
                value={row.name}
                maxLength={120}
                placeholder="Nirmalyam darshan"
                onChange={(event) => editRow(index, { name: event.target.value })}
              />
              <div className="flex items-center justify-end">
                <button type="button" className={iconButton} aria-label="Move up" disabled={index === 0} onClick={() => moveRow(index, -1)}>
                  <ArrowUp className="size-4" />
                </button>
                <button
                  type="button"
                  className={iconButton}
                  aria-label="Move down"
                  disabled={index === draft.rows.length - 1}
                  onClick={() => moveRow(index, 1)}
                >
                  <ArrowDown className="size-4" />
                </button>
                <button
                  type="button"
                  className={`${iconButton} hover:text-ed-danger`}
                  aria-label={`Remove ${row.name || "line"}`}
                  onClick={() => setRows(draft.rows.filter((_, i) => i !== index))}
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          ))}
          {draft.rows.length === 0 && <p className="text-sm text-ink-muted">No timings yet. Add the first one.</p>}
          <Button
            size="sm"
            variant="secondary"
            isDisabled={draft.rows.length >= TEMPLE_SCHEDULE_MAX_ROWS}
            onPress={() => setRows([...draft.rows, { time: "", name: "" }])}
          >
            <Plus className="size-4" /> Add a timing
          </Button>
        </div>

        <TextInput
          label="Note under the table"
          name="note"
          value={draft.note}
          onChange={(note) => patch({ note })}
          placeholder="Timings change during festivals and eclipses."
          description="Leave empty to hide it."
        />
      </section>

      {error && <FormAlert status="danger">{error}</FormAlert>}
      {done && !dirty && <FormAlert status="success">Saved. The live site shows the new timings.</FormAlert>}
      {missing && <p className="text-sm text-ed-danger">Fill in the time and the pooja for every line, or remove the empty ones.</p>}
      <div className="flex gap-2">
        <Button onPress={save} isDisabled={!dirty || missing || saving} isPending={saving}>
          Save schedule
        </Button>
        <Button variant="ghost" isDisabled={!dirty || saving} onPress={() => setDraft(saved)}>
          Discard changes
        </Button>
      </div>
    </div>
  );
}
