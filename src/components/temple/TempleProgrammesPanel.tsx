import { Button, Spinner } from "@heroui/react";
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import {
  TEMPLE_PROGRAMMES_MAX,
  templeContentApi,
  withProgrammeDefaults,
  type ProgrammesOverview,
  type TempleProgramme,
} from "../../api/temple-content.ts";
import type { WebsiteDetail } from "../../api/websites.ts";
import FormAlert from "../ui/FormAlert.tsx";
import TempleProgrammeCard from "./TempleProgrammeCard.tsx";
import TempleProgrammeReport from "./TempleProgrammeReport.tsx";
import { useSavedList } from "./useSavedList.ts";

/** Shop → Community programmes (Temple Connect): the CSR progress cards on the Donate page, and their report. */
export default function TempleProgrammesPanel({ website }: { website: WebsiteDetail }) {
  const api = templeContentApi(website.id);
  const list = useSavedList<TempleProgramme>(api.programmes, api.saveProgrammes, website.id);
  const [overview, setOverview] = useState<ProgrammesOverview | null>(null);
  const [saves, setSaves] = useState(0);
  const { draft } = list;

  // Live progress and the donation funds; loaded again after every save.
  useEffect(() => {
    api.programmesOverview().then(setOverview).catch(() => setOverview(null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [website.id, saves]);

  if (!draft) return list.error ? <FormAlert status="danger">{list.error}</FormAlert> : <Spinner size="sm" />;

  const missing = draft.some((p) => !p.title.trim());
  const saved = list.saved ?? [];

  // The server's progress fits a draft card only while its fund and period are the saved ones.
  const progressFor = (programme: TempleProgramme, index: number) => {
    const before = saved[index];
    const live = overview?.progress[index] ?? null;
    return live && before && before.fundId === programme.fundId && before.period === programme.period ? live : null;
  };

  async function save() {
    await list.submit();
    setSaves((n) => n + 1);
  }

  return (
    <div className="max-w-4xl space-y-4">
      <section className="rounded-xl border border-line bg-surface p-6">
        <h2 className="text-base font-semibold text-ink">Community programmes</h2>
        <p className="mt-1 text-sm text-ink-body">
          The progress cards on the Donate &amp; CSR page. Link a programme to its donation fund and the bar fills by itself from paid
          donations: every month, every financial year or all time. Add cash collected at the temple under “Offline cash”. Programmes
          typed by hand work as before.
        </p>
      </section>

      {draft.map((programme, index) => (
        <TempleProgrammeCard
          key={index}
          programme={programme}
          funds={overview?.funds ?? []}
          progress={progressFor(programme, index)}
          first={index === 0}
          last={index === draft.length - 1}
          onEdit={(patch) => list.edit(index, patch)}
          onMove={(delta) => list.move(index, delta)}
          onRemove={() => list.change(draft.filter((_, i) => i !== index))}
        />
      ))}

      <Button
        size="sm"
        variant="secondary"
        isDisabled={draft.length >= TEMPLE_PROGRAMMES_MAX}
        onPress={() => list.change([...draft, withProgrammeDefaults({ title: "", target: 100 })])}
      >
        <Plus className="size-4" /> Add a programme
      </Button>

      {list.error && <FormAlert status="danger">{list.error}</FormAlert>}
      {list.done && !list.dirty && <FormAlert status="success">Saved. The Donate page shows the new figures.</FormAlert>}
      {missing && <p className="text-sm text-ed-danger">Every programme needs a name.</p>}
      <div className="flex gap-2">
        <Button onPress={save} isDisabled={!list.dirty || missing || list.saving} isPending={list.saving}>
          Save programmes
        </Button>
        <Button variant="ghost" isDisabled={!list.dirty || list.saving} onPress={list.discard}>
          Discard changes
        </Button>
      </div>

      <TempleProgrammeReport load={api.programmeReport} reloadKey={saves} />
    </div>
  );
}
