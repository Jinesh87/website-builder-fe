import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@heroui/react";
import { ArrowRight, CheckCircle2, ListTree, Pause, Pencil, Play, Trash2, XCircle } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import type { Project, ProjectRunsApi, ProjectStage } from "../../api/project-runs.ts";
import { NO_PEOPLE, projectsApi, type ProjectPeople } from "../../api/projects.ts";
import { formatInr } from "../shop/shop-format.ts";
import ConfirmDialog from "../ui/ConfirmDialog.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import { formatDay } from "../accounts/accounts-draft.ts";
import { BackButton, Card, ListState } from "../accounts/accounts-ui.tsx";
import StatusBadge from "../accounts/StatusBadge.tsx";
import CloseProjectDialog from "./CloseProjectDialog.tsx";
import ProjectAccountsCard from "./ProjectAccountsCard.tsx";
import ProjectStockCard from "./ProjectStockCard.tsx";
import { ProjectDetailsDialog, SendBackDialog, StageChangeDialog } from "./ProjectDialogs.tsx";
import { useProjectAccess } from "./project-access.ts";
import { PROJECT_STATUS } from "./project-labels.ts";
import ProjectStageItem from "./ProjectStageItem.tsx";
import ProjectStagesDialog from "./ProjectStagesDialog.tsx";

type Props = { api: ProjectRunsApi; websiteId: string; projectId: string; onBack: () => void; onDeleted: () => void };
type Dialog = { kind: "details" | "stages" | "close" } | { kind: "stage"; stage: ProjectStage } | { kind: "send-back"; stage: ProjectStage } | { kind: "cancel" } | { kind: "delete" };

/** One project: what was agreed, where it stands, what happens next, and its stages. */
export default function ProjectView({ api, websiteId, projectId, onBack, onDeleted }: Props) {
  const access = useProjectAccess();
  const [project, setProject] = useState<Project | null>(null);
  const [people, setPeople] = useState<ProjectPeople>(NO_PEOPLE);
  const [error, setError] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [busy, setBusy] = useState(false);
  const peopleApi = useMemo(() => projectsApi(websiteId), [websiteId]);

  useEffect(() => {
    api.get(projectId).then(setProject).catch((err: unknown) => setError(errorMessage(err)));
    if (access.edit) peopleApi.people().then(setPeople).catch(() => setPeople(NO_PEOPLE));
  }, [api, peopleApi, projectId, access.edit]);

  /** Runs an action that returns the changed project, and shows its error if it fails. */
  const run = useCallback(async (work: () => Promise<Project>) => {
    setError(null);
    setBusy(true);
    try {
      setProject(await work());
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }, []);
  const save = (work: () => Promise<Project>) => run(work).then(() => setDialog(null));

  if (!project) return <ListState error={error} loading={!error} empty={null} />;
  const status = PROJECT_STATUS[project.status];
  const open = project.status === "ACTIVE" || project.status === "ON_HOLD";
  const late = open && project.deadline !== null && project.expectedFinish > project.deadline;
  const facts = [
    ["Workflow", project.workflowName],
    ["Started", formatDay(project.startDate)],
    [project.status === "COMPLETED" ? "Finished" : "Expected finish", formatDay(project.expectedFinish)],
    ["Deadline", project.deadline ? formatDay(project.deadline) : "—"],
    ...(access.money
      ? [
          ["Agreed price", project.valuePaise != null ? formatInr(project.valuePaise) : "—"],
          ["Budget", project.budgetPaise != null ? formatInr(project.budgetPaise) : "—"],
        ]
      : []),
    ["Current stage", project.current.join(", ") || "—"],
    ["Responsible", project.responsible.join(", ") || "—"],
  ];

  return (
    <div className="space-y-4">
      <BackButton label="Projects" onPress={onBack} />
      <Card
        title={`${project.code} · ${project.name}`}
        text={[project.customerName, project.customerPhone, project.customerEmail].filter(Boolean).join(" · ") || "No customer details"}
        actions={
          <>
            <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
            {access.edit && (
              <Button size="sm" variant="outline" onPress={() => setDialog({ kind: "details" })}>
                <Pencil className="size-3.5" /> Edit
              </Button>
            )}
            {access.edit && project.status === "ACTIVE" && (
              <Button size="sm" variant="outline" isDisabled={busy} onPress={() => run(() => api.setStatus(project.id, "ON_HOLD"))}>
                <Pause className="size-3.5" /> Hold
              </Button>
            )}
            {access.edit && project.status !== "ACTIVE" && (
              <Button size="sm" variant="outline" isDisabled={busy} onPress={() => run(() => api.setStatus(project.id, "ACTIVE"))}>
                <Play className="size-3.5" /> {project.status === "COMPLETED" ? "Reopen" : "Resume"}
              </Button>
            )}
            {access.edit && open && (
              <Button size="sm" variant="ghost" isIconOnly aria-label="Cancel project" onPress={() => setDialog({ kind: "cancel" })}>
                <XCircle className="size-4" />
              </Button>
            )}
            {access.remove && (
              <Button size="sm" variant="ghost" isIconOnly aria-label="Delete project" onPress={() => setDialog({ kind: "delete" })}>
                <Trash2 className="size-4" />
              </Button>
            )}
          </>
        }
      >
        <div className="space-y-4 px-5 py-4">
          <div>
            <div className="flex items-center justify-between text-xs text-ink-muted">
              <span>{project.progress}% done</span>
              {project.overdue && <span className="font-medium text-red-600">Overdue</span>}
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-canvas">
              <div className="h-full rounded-full bg-ink transition-all" style={{ width: `${project.progress}%` }} />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 rounded-lg bg-canvas px-3 py-2.5 text-sm text-ink">
            {project.status !== "COMPLETED" && project.status !== "CANCELLED" && <ArrowRight className="size-4 shrink-0" aria-hidden />}
            <span className="min-w-0 flex-1">
              {project.status !== "COMPLETED" && project.status !== "CANCELLED" && <span className="font-medium">Next: </span>}
              {project.nextAction}
            </span>
            {access.approve && project.readyToClose && (
              <Button size="sm" onPress={() => setDialog({ kind: "close" })}>
                <CheckCircle2 className="size-3.5" /> Approve and close
              </Button>
            )}
          </div>
          {late && <p className="text-sm text-red-600">At this pace it finishes on {formatDay(project.expectedFinish)}, after the deadline.</p>}
          <dl className="grid gap-3 text-sm sm:grid-cols-4">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-ink-muted">{label}</dt>
                <dd className="text-ink">{value}</dd>
              </div>
            ))}
          </dl>
          {project.scope && (
            <div>
              <p className="text-xs text-ink-muted">Agreed scope</p>
              <p className="whitespace-pre-line text-sm text-ink">{project.scope}</p>
            </div>
          )}
        </div>
      </Card>

      {error && <FormAlert status="danger">{error}</FormAlert>}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-ink">{access.view ? "Stages" : "Your stages"}</h3>
        {access.edit && open && (
          <Button size="sm" variant="outline" onPress={() => setDialog({ kind: "stages" })}>
            <ListTree className="size-3.5" /> Add, remove or reorder
          </Button>
        )}
      </div>
      <ol className="space-y-2">
        {project.stages.map((stage, index) => (
          <ProjectStageItem
            key={stage.id}
            api={api}
            project={project}
            stage={stage}
            index={index}
            websiteId={websiteId}
            run={run}
            onEdit={() => setDialog({ kind: "stage", stage })}
            onSendBack={() => setDialog({ kind: "send-back", stage })}
          />
        ))}
      </ol>
      {access.money && <ProjectStockCard api={api} project={project} run={run} />}
      {access.money && <ProjectAccountsCard api={api} project={project} websiteId={websiteId} run={run} />}

      {dialog?.kind === "details" && <ProjectDetailsDialog project={project} onClose={() => setDialog(null)} onSave={(input) => save(() => api.update(project.id, input))} />}
      {dialog?.kind === "stage" && (
        <StageChangeDialog stage={dialog.stage} people={people} onClose={() => setDialog(null)} onSave={(change) => save(() => api.changeStage(project.id, dialog.stage.id, change))} />
      )}
      {dialog?.kind === "send-back" && (
        <SendBackDialog stage={dialog.stage} onClose={() => setDialog(null)} onSave={(note) => save(() => api.sendBack(project.id, dialog.stage.id, note))} />
      )}
      {dialog?.kind === "stages" && (
        <ProjectStagesDialog
          api={api}
          project={project}
          people={people}
          onClose={() => setDialog(null)}
          onSaved={(next) => {
            setProject(next);
            setError(null);
            setDialog(null);
          }}
        />
      )}
      <CloseProjectDialog project={project} isOpen={dialog?.kind === "close"} isPending={busy} onConfirm={() => save(() => api.close(project.id))} onCancel={() => setDialog(null)} />
      <ConfirmDialog
        isOpen={dialog?.kind === "cancel"}
        title={`Cancel ${project.code}?`}
        confirmLabel="Cancel project"
        cancelLabel="Keep it"
        tone="danger"
        isPending={busy}
        onConfirm={() => save(() => api.setStatus(project.id, "CANCELLED"))}
        onCancel={() => setDialog(null)}
      >
        <p className="text-sm text-ink-muted">The project stops and moves to Cancelled. You can resume it later.</p>
      </ConfirmDialog>
      <ConfirmDialog
        isOpen={dialog?.kind === "delete"}
        title={`Delete ${project.code}?`}
        confirmLabel="Delete project"
        tone="danger"
        isPending={busy}
        onConfirm={async () => {
          setBusy(true);
          try {
            await api.remove(project.id);
            onDeleted();
          } catch (err) {
            setError(errorMessage(err));
            setBusy(false);
            setDialog(null);
          }
        }}
        onCancel={() => setDialog(null)}
      >
        <p className="text-sm text-ink-muted">The project, its stages, tasks and file links are removed. Stock taken for it stays used (return it first if it wasn't). This can't be undone. The files stay in your media library.</p>
      </ConfirmDialog>
    </div>
  );
}
