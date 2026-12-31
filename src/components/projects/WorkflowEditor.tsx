import { useEffect, useState } from "react";
import { Button } from "@heroui/react";
import { Plus } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import { NO_PEOPLE, type ProjectPeople, type ProjectsApi, type Workflow, type WorkflowStage } from "../../api/projects.ts";
import FormAlert from "../ui/FormAlert.tsx";
import TextInput from "../ui/TextInput.tsx";
import { BackButton, Card } from "../accounts/accounts-ui.tsx";
import StageListEditor from "./StageListEditor.tsx";
import { billTotal, daysText, draftProblem, newStage, plannedDays } from "./workflow-draft.ts";

type Props = {
  api: ProjectsApi;
  /** null = a new workflow, filled from `start`. */
  workflow: Workflow | null;
  start: { name: string; description: string | null; stages: WorkflowStage[] };
  onBack: () => void;
  onSaved: (workflow: Workflow) => void;
};

/** Adds or edits a workflow template: its name and its stages, in order. */
export default function WorkflowEditor({ api, workflow, start, onBack, onSaved }: Props) {
  const [name, setName] = useState(start.name);
  const [description, setDescription] = useState(start.description ?? "");
  const [stages, setStages] = useState<WorkflowStage[]>(start.stages);
  const [people, setPeople] = useState<ProjectPeople>(NO_PEOPLE);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const problem = draftProblem(name, stages);

  useEffect(() => {
    api.people().then(setPeople).catch(() => setPeople(NO_PEOPLE));
  }, [api]);
  const billed = billTotal(stages);

  async function save() {
    if (problem) return;
    setSaving(true);
    setError(null);
    const input = { name: name.trim(), description: description.trim() || null, stages };
    try {
      onSaved(workflow ? await api.updateWorkflow(workflow.id, input) : await api.createWorkflow(input));
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <BackButton label="Workflow templates" onPress={onBack} />
      <Card
        title={workflow ? `Edit "${workflow.name}"` : "New workflow"}
        text={workflow ? "Changes apply to projects you start from now on. Projects already running keep their steps." : "The steps a job of this kind goes through."}
      >
        <div className="grid gap-4 px-5 py-4 sm:grid-cols-2">
          <TextInput label="Name" name="name" value={name} onChange={setName} placeholder="e.g. Kitchen interior" isRequired autoFocus={!workflow} />
          <TextInput label="Description (optional)" name="description" value={description} onChange={setDescription} placeholder="When to use this workflow" />
        </div>
      </Card>

      <Card
        title={`Stages (${stages.length})`}
        text={`About ${daysText(plannedDays(stages))} end to end${billed ? ` · ${billed}% of the price billed by stages` : ""}. Drag or use the arrows to reorder. Untick On to skip an optional stage.`}
        actions={
          <Button size="sm" variant="outline" isDisabled={stages.length >= 30} onPress={() => setStages([...stages, newStage()])}>
            <Plus className="size-4" /> Add stage
          </Button>
        }
      >
        <div className="px-5 py-4">
          <StageListEditor stages={stages} people={people} onChange={setStages} />
        </div>
      </Card>

      {(error || problem) && <FormAlert status={error ? "danger" : "warning"}>{error ?? problem}</FormAlert>}
      <div className="flex justify-end gap-2">
        <Button variant="outline" onPress={onBack}>
          Cancel
        </Button>
        <Button onPress={save} isPending={saving} isDisabled={saving || Boolean(problem)}>
          {workflow ? "Save workflow" : "Create workflow"}
        </Button>
      </div>
    </div>
  );
}
