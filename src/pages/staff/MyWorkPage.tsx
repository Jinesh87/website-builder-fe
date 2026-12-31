import { Link } from "react-router-dom";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { myWorkApi, type MyStage } from "../../api/my-work.ts";
import { useAuth } from "../../auth/auth-context.ts";
import PageHeader from "../../components/app/PageHeader.tsx";
import { formatDay } from "../../components/accounts/accounts-draft.ts";
import { Card, ListState } from "../../components/accounts/accounts-ui.tsx";
import StatusBadge from "../../components/accounts/StatusBadge.tsx";
import { useList } from "../../components/accounts/use-list.ts";
import { STAGE_STATUS } from "../../components/projects/project-labels.ts";

const GROUPS: { title: string; text: string; has: (stage: MyStage) => boolean }[] = [
  { title: "Do now", text: "Open one to tick tasks, add files and mark it as done.", has: (stage) => stage.status === "IN_PROGRESS" },
  { title: "Waiting for approval", text: "You finished these. Someone still has to approve them.", has: (stage) => stage.status === "AWAITING_APPROVAL" },
  { title: "Coming up", text: "These start when the stages before them are done.", has: (stage) => stage.status === "WAITING" },
];

/** A staff member's first page: the project stages given to them, most urgent first. */
export default function MyWorkPage() {
  const { user } = useAuth();
  const { data, error } = useList(() => myWorkApi.get(), "");
  const late = data?.stages.filter((stage) => stage.late).length ?? 0;
  return (
    <div className="px-6 py-8 sm:px-8">
      <PageHeader title="My work" description={user ? `${user.fullName} · ${user.client?.businessName ?? ""}` : undefined} />
      <div className="mt-6 space-y-4">
        {late > 0 && (
          <p className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertTriangle className="size-4 shrink-0" aria-hidden /> {late} {late === 1 ? "stage is" : "stages are"} late.
          </p>
        )}
        {!data && <ListState error={error} loading={!error} empty={null} />}
        {data?.stages.length === 0 && (
          <div className="rounded-xl border border-line bg-surface px-6 py-14 text-center">
            <CheckCircle2 className="mx-auto size-8 text-ink-muted" aria-hidden />
            <p className="mt-3 font-medium text-ink">Nothing for you right now</p>
            <p className="mt-1 text-sm text-ink-muted">Project stages given to you show here.</p>
          </div>
        )}
        {GROUPS.map((group) => {
          const stages = data?.stages.filter(group.has) ?? [];
          if (!stages.length) return null;
          return (
            <Card key={group.title} title={`${group.title} (${stages.length})`} text={group.text}>
              <ul className="divide-y divide-line">
                {stages.map((stage) => (
                  <StageRow key={stage.id} stage={stage} showWebsite={data!.websites.length > 1} />
                ))}
              </ul>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function StageRow({ stage, showWebsite }: { stage: MyStage; showWebsite: boolean }) {
  const { project, website } = stage;
  const status = STAGE_STATUS[stage.status];
  return (
    <li>
      <Link to={`/projects?section=projects&website=${website.id}&project=${project.id}`} className="flex flex-wrap items-center gap-3 px-5 py-3 hover:bg-canvas">
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-ink">{stage.name}</span>
          <span className="block truncate text-xs text-ink-muted">
            {[`${project.code} ${project.name}`, project.customerName, showWebsite && website.name].filter(Boolean).join(" · ")}
          </span>
        </span>
        {stage.tasks > 0 && (
          <span className="text-xs text-ink-muted">
            {stage.tasksDone} of {stage.tasks} tasks
          </span>
        )}
        {stage.dueOn && <span className={`text-xs ${stage.late ? "font-medium text-red-600" : "text-ink-muted"}`}>{stage.late ? "Late, was due" : "Due"} {formatDay(stage.dueOn)}</span>}
        <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
      </Link>
    </li>
  );
}
