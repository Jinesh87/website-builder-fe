import { useCallback, useEffect, useState } from "react";
import { Button } from "@heroui/react";
import { Copy, Pencil, Plus, Trash2, Workflow as WorkflowIcon } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import type { ProjectsApi, Workflow, WorkflowStage } from "../../api/projects.ts";
import CommonModal from "../ui/AppModal.tsx";
import ConfirmDialog from "../ui/ConfirmDialog.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import { Card, ListState } from "../accounts/accounts-ui.tsx";
import { useProjectAccess } from "./project-access.ts";
import WorkflowEditor from "./WorkflowEditor.tsx";
import { copyStages, daysText } from "./workflow-draft.ts";
import { WORKFLOW_PRESETS } from "./workflow-presets.ts";

type Editing = { workflow: Workflow | null; start: { name: string; description: string | null; stages: WorkflowStage[] } };

/** Projects → Workflow templates: the client's own steps for each kind of job. */
export default function WorkflowsSection({ api }: { api: ProjectsApi }) {
  const access = useProjectAccess();
  const [workflows, setWorkflows] = useState<Workflow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [removing, setRemoving] = useState<Workflow | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const reload = useCallback(() => {
    api
      .workflows()
      .then(setWorkflows)
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [api]);
  useEffect(reload, [reload]);

  const freeName = (base: string) => {
    const taken = new Set((workflows ?? []).map((item) => item.name.toLowerCase()));
    if (!taken.has(base.toLowerCase())) return base;
    for (let n = 2; ; n++) if (!taken.has(`${base} (${n})`.toLowerCase())) return `${base} (${n})`;
  };

  async function remove(workflow: Workflow) {
    setBusy(true);
    setProblem(null);
    try {
      await api.removeWorkflow(workflow.id);
      reload();
    } catch (err) {
      setProblem(errorMessage(err));
    } finally {
      setBusy(false);
      setRemoving(null);
    }
  }

  if (editing) {
    return (
      <WorkflowEditor
        api={api}
        workflow={editing.workflow}
        start={editing.start}
        onBack={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          reload();
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      <Card
        title="Workflow templates"
        text="Set up the steps each kind of job goes through. When you start a project you pick one, and the project gets its own copy."
        actions={
          <Button size="sm" onPress={() => setPicking(true)}>
            <Plus className="size-4" /> New workflow
          </Button>
        }
      >
        <ListState error={error} loading={!workflows && !error} empty={workflows?.length === 0 ? "No workflows yet. Create one from an example or start empty." : null} />
        {problem && (
          <div className="px-5 pt-4">
            <FormAlert status="danger">{problem}</FormAlert>
          </div>
        )}
        {workflows && workflows.length > 0 && (
          <ul className="divide-y divide-line">
            {workflows.map((workflow) => (
              <li key={workflow.id} className="flex flex-wrap items-start gap-3 px-5 py-4">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink">{workflow.name}</p>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {workflow.stages.filter((stage) => stage.enabled).length} of {workflow.stages.length} {workflow.stages.length === 1 ? "stage" : "stages"} on · about {daysText(workflow.totalDays)}
                    {workflow.billPercent ? ` · ${workflow.billPercent}% of the price billed by stages` : ""}
                    {workflow.description ? ` · ${workflow.description}` : ""}
                  </p>
                  <ol className="mt-2 flex flex-wrap gap-1.5">
                    {workflow.stages.map((stage, index) => (
                      <li
                        key={stage.id}
                        className={`rounded-full border border-line bg-canvas px-2.5 py-0.5 text-xs ${stage.enabled ? "text-ink" : "text-ink-muted line-through"}`}
                      >
                        {!stage.waitsForPrevious && index > 0 ? "∥ " : `${index + 1}. `}
                        {stage.name}
                      </li>
                    ))}
                  </ol>
                </div>
                <div className="flex gap-1">
                  <Button size="sm" variant="outline" onPress={() => setEditing({ workflow, start: workflow })}>
                    <Pencil className="size-4" /> Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    isIconOnly
                    aria-label={`Copy ${workflow.name}`}
                    onPress={() => setEditing({ workflow: null, start: { ...workflow, name: freeName(`${workflow.name} copy`), stages: copyStages(workflow.stages) } })}
                  >
                    <Copy className="size-4" />
                  </Button>
                  {access.remove && (
                    <Button size="sm" variant="ghost" isIconOnly aria-label={`Delete ${workflow.name}`} onPress={() => setRemoving(workflow)}>
                      <Trash2 className="size-4" />
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <CommonModal isOpen={picking} onClose={() => setPicking(false)} size="lg" title="New workflow" subtitle="Start from an example and change anything, or start empty.">
        <div className="grid gap-2 sm:grid-cols-2">
          {WORKFLOW_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setPicking(false);
                const name = preset.id === "blank" ? "" : freeName(preset.name);
                setEditing({ workflow: null, start: { name, description: null, stages: preset.stages() } });
              }}
              className="flex items-start gap-3 rounded-xl border border-line p-3 text-left hover:border-ed-accent hover:bg-canvas"
            >
              <WorkflowIcon className="mt-0.5 size-4 shrink-0 text-ink-muted" aria-hidden />
              <span>
                <span className="block text-sm font-medium text-ink">{preset.name}</span>
                <span className="block text-xs text-ink-muted">{preset.text}</span>
              </span>
            </button>
          ))}
        </div>
      </CommonModal>

      <ConfirmDialog
        isOpen={Boolean(removing)}
        title={`Delete "${removing?.name}"?`}
        confirmLabel="Delete workflow"
        tone="danger"
        isPending={busy}
        onConfirm={() => removing && remove(removing)}
        onCancel={() => setRemoving(null)}
      >
        <p className="text-sm text-ink-muted">Projects already started from it keep their own steps. This can't be undone.</p>
      </ConfirmDialog>
    </div>
  );
}
