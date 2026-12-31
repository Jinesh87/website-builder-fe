import { useEffect, useState } from "react";
import { Button } from "@heroui/react";
import { Plus } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import type { Project, ProjectRunsApi, SourceChoice } from "../../api/project-runs.ts";
import { NO_PEOPLE, type ProjectPeople, type ProjectsApi, type Workflow, type WorkflowStage } from "../../api/projects.ts";
import { formatInr } from "../shop/shop-format.ts";
import CommonModal from "../ui/AppModal.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import SelectInput from "../ui/SelectInput.tsx";
import { todayInIndia } from "../accounts/accounts-draft.ts";
import { useProjectAccess } from "./project-access.ts";
import ProjectFields, { projectForm, projectFormProblem, readProjectForm } from "./ProjectFields.tsx";
import StageListEditor from "./StageListEditor.tsx";
import { copyStages, daysText, newStage, plannedDays, stagesProblem } from "./workflow-draft.ts";

/** The confirmed sale a project starts from. */
export type ProjectSource = { kind: "quotation" | "order"; id: string };
type Props = {
  api: ProjectRunsApi;
  workflowsApi: ProjectsApi;
  /** Opened from an accepted quotation or a confirmed order. */
  startFrom?: ProjectSource | null;
  onClose: () => void;
  onCreated: (project: Project) => void;
  onNoWorkflow: () => void;
};
type Choice = SourceChoice & ProjectSource;
const key = (source: ProjectSource) => `${source.kind}:${source.id}`;

/** Starts a project: the sale it comes from, its scope, budget and timeline, then the workflow and its stages set up for this job. */
export default function NewProjectDialog({ api, workflowsApi, startFrom, onClose, onCreated, onNoWorkflow }: Props) {
  const { money } = useProjectAccess();
  const [workflows, setWorkflows] = useState<Workflow[] | null>(null);
  const [workflowId, setWorkflowId] = useState("");
  const [stages, setStages] = useState<WorkflowStage[]>([]);
  const [people, setPeople] = useState<ProjectPeople>(NO_PEOPLE);
  const [form, setForm] = useState(() => projectForm({ startDate: todayInIndia() }));
  const [choices, setChoices] = useState<Choice[]>([]);
  const [source, setSource] = useState<Choice | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    workflowsApi
      .workflows()
      .then((list) => {
        setWorkflows(list);
        if (list[0]) pick(list[0]);
      })
      .catch((err: unknown) => setError(errorMessage(err)));
    workflowsApi.people().then(setPeople).catch(() => setPeople(NO_PEOPLE));
  }, [workflowsApi]);

  useEffect(() => {
    // Orders and quotations show prices.
    if (!money) return;
    const of = (kind: ProjectSource["kind"]) => (list: SourceChoice[]): Choice[] => list.map((item) => ({ ...item, kind }));
    const none = (): Choice[] => [];
    const wantedOrder = startFrom?.kind === "order" ? startFrom.id : null;
    Promise.all([
      api.quotations().then(of("quotation")).catch(none),
      api.orders().then(of("order")).catch(none),
      // The order it was opened from may be older than the ones in the list.
      wantedOrder ? api.orders(wantedOrder).then(of("order")).catch(none) : none(),
    ]).then(([quotations, orders, wanted]) => {
      const list = [...quotations, ...wanted, ...orders.filter((item) => item.id !== wantedOrder)];
      setChoices(list);
      const first = startFrom && list.find((item) => key(item) === key(startFrom));
      if (first) applySource(first);
      else if (startFrom) setError(startFrom.kind === "order" ? "That order already has a project, or it isn't confirmed yet." : "That quotation already has a project, or it isn't accepted yet.");
    });
  }, [api, money]);

  /** Fills the form from the sale. Phone, email and scope are copied from it when the project is saved. */
  function applySource(next: Choice | null) {
    setSource(next);
    if (!next) return;
    setForm((current) => ({ ...current, name: current.name || `${next.customerName || "Project"} (${next.label})`, customerName: next.customerName, value: String(next.totalPaise / 100) }));
  }

  function pick(workflow: Workflow) {
    setWorkflowId(workflow.id);
    setStages(copyStages(workflow.stages));
  }

  const problem = projectFormProblem(form) ?? stagesProblem(stages);

  async function save() {
    if (!workflowId || problem) return;
    setSaving(true);
    setError(null);
    try {
      onCreated(
        await api.create({
          ...readProjectForm(form),
          startDate: form.startDate,
          workflowId,
          stages,
          quotationId: source?.kind === "quotation" ? source.id : null,
          orderId: source?.kind === "order" ? source.id : null,
        }),
      );
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  const empty = workflows?.length === 0;
  const heading = "text-sm font-semibold text-ink";
  return (
    <CommonModal
      isOpen
      onClose={onClose}
      size="full"
      enableBackdropClose={false}
      title="New project"
      subtitle="The project gets its own copy of the stages. Changes here don't change the workflow template."
      subtitleClassName="whitespace-normal!"
      primaryAction={empty ? { label: "Create a workflow", onPress: onNoWorkflow } : { label: "Start project", onPress: save, isPending: saving, isDisabled: saving || Boolean(problem) || !workflowId }}
      secondaryAction={{ label: "Cancel", onPress: onClose }}
    >
      {empty ? (
        <p className="text-sm text-ink-muted">You need a workflow first: the stages your jobs go through. Create one under Workflow templates.</p>
      ) : (
        <div className="space-y-6">
          <section className="space-y-4">
            <h4 className={heading}>1. What was agreed</h4>
            {choices.length > 0 && (
              <SelectInput
                label="From a confirmed order or accepted quotation (optional)"
                value={source ? key(source) : "none"}
                onChange={(value) => applySource(choices.find((item) => key(item) === value) ?? null)}
                options={[{ value: "none", label: "None" }, ...choices.map((item) => ({ value: key(item), label: `${item.label} · ${item.customerName || "No name"} · ${formatInr(item.totalPaise)}` }))]}
              />
            )}
            {source && (
              <p className="-mt-2 text-xs text-ink-muted">
                Phone, email and scope come from the {source.kind} when you leave them empty.
                {source.kind === "order" && " The order is the customer's bill, so milestone and WIP bills are off. Extra work can be billed with a claim sheet stage."}
              </p>
            )}
            <ProjectFields form={form} onChange={setForm} isNew />
          </section>
          <section className="space-y-3">
            <h4 className={heading}>2. Workflow and stages for this job</h4>
            <SelectInput
              label="Workflow template"
              value={workflowId}
              onChange={(id) => {
                const next = workflows?.find((item) => item.id === id);
                if (next) pick(next);
              }}
              options={(workflows ?? []).map((item) => ({ value: item.id, label: item.name }))}
            />
            <p className="text-xs text-ink-muted">
              About {daysText(plannedDays(stages))} end to end. Drag to reorder, untick On to skip a stage, open one to set who does it, days and tasks.
            </p>
            <StageListEditor stages={stages} people={people} onChange={setStages} />
            <Button size="sm" variant="outline" isDisabled={stages.length >= 30} onPress={() => setStages((current) => [...current, newStage()])}>
              <Plus className="size-4" /> Add stage
            </Button>
          </section>
        </div>
      )}
      {(error || (problem && form.name)) && (
        <div className="mt-4">
          <FormAlert status={error ? "danger" : "warning"}>{error ?? problem}</FormAlert>
        </div>
      )}
    </CommonModal>
  );
}
