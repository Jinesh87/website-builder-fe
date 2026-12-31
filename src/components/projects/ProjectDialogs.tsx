import { useState } from "react";
import type { Project, ProjectDetails, ProjectStage, StageChange } from "../../api/project-runs.ts";
import type { ProjectPeople } from "../../api/projects.ts";
import CommonModal from "../ui/AppModal.tsx";
import SelectInput from "../ui/SelectInput.tsx";
import TextAreaInput from "../ui/TextAreaInput.tsx";
import TextInput from "../ui/TextInput.tsx";
import TeamSelect from "../team/TeamSelect.tsx";
import { DateInput } from "../accounts/accounts-ui.tsx";
import { personOptions } from "./project-access.ts";
import ProjectFields, { projectForm, projectFormProblem, readProjectForm } from "./ProjectFields.tsx";

type Save<T> = { onClose: () => void; onSave: (value: T) => Promise<void> };

/** A dialog's saving flag around an async save. */
function useSaving() {
  const [saving, setSaving] = useState(false);
  return [saving, async (work: () => Promise<void>) => {
    setSaving(true);
    try {
      await work();
    } finally {
      setSaving(false);
    }
  }] as const;
}

/** The project's agreed scope, price, budget and deadline. */
export function ProjectDetailsDialog({ project, onClose, onSave }: { project: Project } & Save<ProjectDetails>) {
  const [form, setForm] = useState(() => projectForm(project));
  const [saving, saveWith] = useSaving();
  const problem = projectFormProblem(form);
  return (
    <CommonModal
      isOpen
      onClose={onClose}
      size="full"
      title="Project details"
      primaryAction={{ label: "Save", isPending: saving, isDisabled: saving || Boolean(problem), onPress: () => saveWith(() => onSave(readProjectForm(form))) }}
      secondaryAction={{ label: "Cancel", onPress: onClose }}
    >
      <ProjectFields form={form} onChange={setForm} />
      {problem && <p className="mt-3 text-sm text-red-600">{problem}</p>}
    </CommonModal>
  );
}

/** Changes one stage for this project only: who, days, due day, note. */
export function StageChangeDialog({ stage, people, onClose, onSave }: { stage: ProjectStage; people: ProjectPeople } & Save<StageChange>) {
  const [form, setForm] = useState({
    ownerUserId: stage.owner?.id ?? "",
    ownerTeam: stage.ownerTeam ?? "",
    days: stage.days == null ? "" : String(stage.days),
    dueOn: stage.dueOn ?? "",
    note: stage.note ?? "",
  });
  const [saving, saveWith] = useSaving();
  const set = (key: keyof typeof form) => (value: string) => setForm((current) => ({ ...current, [key]: value }));
  const days = form.days.trim() === "" ? null : Number(form.days);
  const bad = days !== null && (!Number.isInteger(days) || days < 0 || days > 999);
  return (
    <CommonModal
      isOpen
      onClose={onClose}
      size="lg"
      title={`Change "${stage.name}"`}
      subtitle="Only for this project. The workflow template stays as it is."
      primaryAction={{
        label: "Save",
        isPending: saving,
        isDisabled: saving || bad,
        onPress: () =>
          saveWith(() =>
            onSave({ ownerUserId: form.ownerUserId || null, ownerTeam: form.ownerTeam.trim() || null, days, dueOn: form.dueOn || null, note: form.note.trim() || null }),
          ),
      }}
      secondaryAction={{ label: "Cancel", onPress: onClose }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectInput
          label="Responsible person"
          value={form.ownerUserId}
          onChange={set("ownerUserId")}
          options={[{ value: "", label: "Nobody yet" }, ...personOptions(people.people)]}
        />
        <TeamSelect label="Team / department" value={form.ownerTeam} onChange={set("ownerTeam")} teams={people.teams} />
        <TextInput label="Expected days" name="days" value={form.days} onChange={set("days")} error={bad ? "Whole days, 0 to 999" : undefined} />
        <DateInput label="Due date" value={form.dueOn} onChange={set("dueOn")} />
        <div className="sm:col-span-2">
          <TextAreaInput label="Note" name="note" rows={3} value={form.note} onChange={set("note")} />
        </div>
      </div>
    </CommonModal>
  );
}

/** Not approved: says why, and puts the stage back to work. */
export function SendBackDialog({ stage, onClose, onSave }: { stage: ProjectStage } & Save<string | null>) {
  const [note, setNote] = useState("");
  const [saving, saveWith] = useSaving();
  return (
    <CommonModal
      isOpen
      onClose={onClose}
      title={`Send "${stage.name}" back`}
      subtitle="The stage goes back to in progress, with your note on it."
      primaryAction={{ label: "Send back", isPending: saving, isDisabled: saving, onPress: () => saveWith(() => onSave(note.trim() || null)) }}
      secondaryAction={{ label: "Cancel", onPress: onClose }}
    >
      <TextAreaInput label="What needs to change" name="note" rows={3} value={note} onChange={setNote} />
    </CommonModal>
  );
}
