import { useEffect, useRef, useState } from "react";
import { Button } from "@heroui/react";
import { AlertTriangle, Check, ChevronDown, Pencil, X } from "lucide-react";
import type { Project, ProjectRunsApi, ProjectStage } from "../../api/project-runs.ts";
import { formatDay } from "../accounts/accounts-draft.ts";
import StatusBadge from "../accounts/StatusBadge.tsx";
import { useProjectAccess } from "./project-access.ts";
import { STAGE_STATUS } from "./project-labels.ts";
import StageBillingBlock from "./StageBillingBlock.tsx";
import StageFilesBlock from "./StageFilesBlock.tsx";
import { daysText } from "./workflow-draft.ts";

type Props = {
  api: ProjectRunsApi;
  project: Project;
  stage: ProjectStage;
  index: number;
  websiteId: string;
  /** Runs an action that returns the changed project; errors are shown by the page. */
  run: (work: () => Promise<Project>) => Promise<void>;
  onEdit: () => void;
  onSendBack: () => void;
};

/** One stage of a running project: tasks, files and the button that moves it on. */
export default function ProjectStageItem({ api, project, stage, index, websiteId, run, onEdit, onSendBack }: Props) {
  const working = stage.status === "IN_PROGRESS" || stage.status === "AWAITING_APPROVAL";
  const [open, setOpen] = useState(working);
  // When its turn comes a stage opens, and it folds once done.
  const wasWorking = useRef(working);
  useEffect(() => {
    if (wasWorking.current !== working) setOpen(working);
    wasWorking.current = working;
  }, [working]);
  const [task, setTask] = useState("");
  const live = project.status === "ACTIVE";
  const access = useProjectAccess();
  const works = access.edit || access.isMine(stage);
  const editable = live && works && stage.status !== "DONE" && (access.edit || stage.status !== "AWAITING_APPROVAL");
  const who = stage.owner?.fullName ?? stage.ownerTeam;
  const status = STAGE_STATUS[stage.status];
  const when = stage.status === "DONE" && stage.doneAt ? `Done ${formatDay(stage.doneAt.slice(0, 10))}` : stage.dueOn ? `Due ${formatDay(stage.dueOn)}` : `Expected by ${formatDay(stage.expectedEnd)}`;

  async function addTask() {
    const text = task.trim();
    if (!text) return;
    await run(() => api.addTask(project.id, stage.id, text));
    setTask("");
  }

  return (
    <li className={`rounded-xl border bg-surface ${working ? "border-ink/30 shadow-sm" : "border-line"}`}>
      {!stage.waitsForPrevious && index > 0 && <p className="border-b border-line bg-canvas px-4 py-1 text-xs text-ink-muted">Runs at the same time as the stage above</p>}
      <button type="button" onClick={() => setOpen(!open)} className="flex w-full items-center gap-3 px-4 py-3 text-left" aria-expanded={open}>
        <span className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold ${stage.status === "DONE" ? "bg-emerald-600 text-white" : working ? "bg-ink text-white" : "bg-canvas text-ink-muted"}`}>
          {stage.status === "DONE" ? <Check className="size-4" /> : index + 1}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-ink">{stage.name}</span>
          <span className="block truncate text-xs text-ink-muted">{[who, when, stage.days != null && `${daysText(stage.days)} planned`].filter(Boolean).join(" · ")}</span>
        </span>
        {stage.overdue && (
          <span className="flex items-center gap-1 text-xs font-medium text-red-600">
            <AlertTriangle className="size-3.5" /> Overdue
          </span>
        )}
        <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
        <ChevronDown className={`size-4 text-ink-muted transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
      {open && (
        <div className="space-y-4 border-t border-line px-4 py-4">
          {stage.note && <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">{stage.note}</p>}
          <div>
            <p className="mb-1.5 text-xs font-medium text-ink">Tasks</p>
            {stage.tasks.length === 0 && <p className="text-xs text-ink-muted">No tasks.</p>}
            <ul className="space-y-1">
              {stage.tasks.map((item) => (
                <li key={item.id} className="group flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="size-4 accent-ink"
                    checked={item.done}
                    disabled={!editable}
                    onChange={(event) => run(() => api.setTask(project.id, stage.id, item.id, event.target.checked))}
                    aria-label={item.text}
                  />
                  <span className={item.done ? "text-ink-muted line-through" : "text-ink"}>{item.text}</span>
                  {editable && access.edit && (
                    <button type="button" onClick={() => run(() => api.removeTask(project.id, stage.id, item.id))} className="text-ink-muted opacity-0 hover:text-red-600 group-hover:opacity-100 focus:opacity-100" aria-label={`Remove task ${item.text}`}>
                      <X className="size-3.5" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
            {editable && (
              <form
                className="mt-2 flex gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  void addTask();
                }}
              >
                <input value={task} onChange={(event) => setTask(event.target.value)} maxLength={120} placeholder="Add a task for this project" aria-label="New task" className="h-8 min-w-0 flex-1 rounded-lg border border-ed-border px-2.5 text-sm focus:border-ed-accent focus:outline-none" />
                <Button size="sm" variant="outline" type="submit" isDisabled={!task.trim()}>Add</Button>
              </form>
            )}
          </div>
          {stage.files !== "off" && (
            <StageFilesBlock
              stage={stage}
              editable={editable}
              onUpload={(file) => run(() => api.upload(project.id, stage.id, file))}
              onDetach={(mediaId) => run(() => api.detach(project.id, stage.id, mediaId))}
            />
          )}
          {access.money && stage.billing !== "none" && <StageBillingBlock api={api} project={project} stage={stage} websiteId={websiteId} run={run} />}
          {(stage.approval !== "none" || stage.approvedBy) && (
            <p className="text-xs text-ink-muted">
              {[
                stage.approval !== "none" && (stage.approval === "customer" ? "Needs the customer's approval" : "Needs your team's approval"),
                stage.approvedBy && `Approved by ${stage.approvedBy}`,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
            {live && works && stage.status === "IN_PROGRESS" && (
              <Button size="sm" onPress={() => run(() => api.complete(project.id, stage.id))}>
                {stage.approval === "none" ? "Mark as done" : "Done, send for approval"}
              </Button>
            )}
            {live && !access.approve && stage.status === "AWAITING_APPROVAL" && <p className="text-xs text-ink-muted">Sent for approval. Nothing more for you to do here.</p>}
            {live && access.approve && stage.status === "AWAITING_APPROVAL" && (
              <>
                <Button size="sm" onPress={() => run(() => api.approve(project.id, stage.id))}>
                  {stage.approval === "customer" ? "Customer approved" : "Approve"}
                </Button>
                <Button size="sm" variant="outline" onPress={onSendBack}>Send back</Button>
              </>
            )}
            {access.edit && (
              <Button size="sm" variant="ghost" onPress={onEdit}>
                <Pencil className="size-3.5" /> Change for this project
              </Button>
            )}
          </div>
        </div>
      )}
    </li>
  );
}
