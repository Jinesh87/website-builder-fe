import { useMemo, useState } from "react";
import { Button } from "@heroui/react";
import { Plus } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import type { Project, ProjectRunsApi } from "../../api/project-runs.ts";
import type { ProjectPerson } from "../../api/projects.ts";
import CommonModal from "../ui/AppModal.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import { stageLock, toDraft, type StageLock } from "./stage-locks.ts";
import StageListEditor from "./StageListEditor.tsx";
import { newStage, stagesProblem } from "./workflow-draft.ts";

type Props = { api: ProjectRunsApi; project: Project; people: ProjectPerson[]; onClose: () => void; onSaved: (project: Project) => void };

/** Adds, removes, reorders and changes the stages of this project only. The workflow template stays as it is. */
export default function ProjectStagesDialog({ api, project, people, onClose, onSaved }: Props) {
  const [stages, setStages] = useState(() => project.stages.map(toDraft));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const locks = useMemo(() => {
    const stockIds = new Set(project.accounts.stock.map((line) => line.stageId).filter((id): id is string => Boolean(id)));
    return new Map(project.stages.map((stage) => [stage.id, stageLock(stage, stockIds)]).filter((entry): entry is [string, StageLock] => entry[1] !== null));
  }, [project]);
  const problem = stagesProblem(stages);

  async function save() {
    setSaving(true);
    setError(null);
    try {
      onSaved(await api.setStages(project.id, { knownIds: project.stages.map((stage) => stage.id), stages }));
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  return (
    <CommonModal
      isOpen
      onClose={onClose}
      size="full"
      enableBackdropClose={false}
      title={`Stages of ${project.code}`}
      subtitle="Only for this project. The workflow template stays as it is. Stages that have started stay on top."
      subtitleClassName="whitespace-normal!"
      primaryAction={{ label: "Save stages", onPress: save, isPending: saving, isDisabled: saving || Boolean(problem) }}
      secondaryAction={{ label: "Cancel", onPress: onClose }}
    >
      <div className="space-y-3">
        <StageListEditor stages={stages} people={people} onChange={setStages} locks={locks} canSkip={false} />
        <Button size="sm" variant="outline" isDisabled={stages.length >= 30} onPress={() => setStages((current) => [...current, newStage()])}>
          <Plus className="size-4" /> Add stage
        </Button>
        {(error || problem) && <FormAlert status={error ? "danger" : "warning"}>{error ?? problem}</FormAlert>}
      </div>
    </CommonModal>
  );
}
