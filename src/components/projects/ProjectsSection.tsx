import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@heroui/react";
import { AlertTriangle, Plus } from "lucide-react";
import type { ProjectFilter, ProjectRunsApi } from "../../api/project-runs.ts";
import type { ProjectsApi } from "../../api/projects.ts";
import { useDebouncedValue } from "../../hooks/use-debounced-value.ts";
import ShopSearchField from "../shop/ShopSearchField.tsx";
import SelectInput from "../ui/SelectInput.tsx";
import { formatDay } from "../accounts/accounts-draft.ts";
import { Card, ListState, Pager } from "../accounts/accounts-ui.tsx";
import StatusBadge from "../accounts/StatusBadge.tsx";
import { useList } from "../accounts/use-list.ts";
import NewProjectDialog, { type ProjectSource } from "./NewProjectDialog.tsx";
import { useProjectAccess } from "./project-access.ts";
import { PROJECT_FILTERS, PROJECT_STATUS } from "./project-labels.ts";
import ProjectView from "./ProjectView.tsx";

/** Projects → Projects: every job, where it stands and who has it now. */
export default function ProjectsSection({ api, workflowsApi, websiteId, onWorkflows }: { api: ProjectRunsApi; workflowsApi: ProjectsApi; websiteId: string; onWorkflows: () => void }) {
  const access = useProjectAccess();
  const [search, setSearch] = useState("");
  const query = useDebouncedValue(search.trim(), 250);
  const [filter, setFilter] = useState<ProjectFilter>("open");
  const [page, setPage] = useState(1);
  const [searchParams, setSearchParams] = useSearchParams();
  // From a quotation or order (Start project) or a reminder (opens the project). Read once, then dropped from the URL.
  const [startFrom] = useState<ProjectSource | null>(() => {
    const [quotation, order] = [searchParams.get("fromQuotation"), searchParams.get("fromOrder")];
    return quotation ? { kind: "quotation", id: quotation } : order ? { kind: "order", id: order } : null;
  });
  const [creating, setCreating] = useState<{ from: ProjectSource | null } | null>(startFrom && { from: startFrom });
  const [openId, setOpenId] = useState<string | null>(() => searchParams.get("project"));
  useEffect(() => {
    const once = ["fromQuotation", "fromOrder", "project"];
    if (!once.some((name) => searchParams.has(name))) return;
    const params = new URLSearchParams(searchParams);
    once.forEach((name) => params.delete(name));
    setSearchParams(params, { replace: true });
  }, []);
  useEffect(() => setPage(1), [query, filter]);
  const { data, error, reload } = useList(() => api.list({ search: query, filter, page }), `${query}|${filter}|${page}|${openId}`);

  if (openId) return <ProjectView api={api} websiteId={websiteId} projectId={openId} onBack={() => setOpenId(null)} onDeleted={() => setOpenId(null)} />;

  return (
    <div className="space-y-4">
      <Card
        title="Projects"
        text="Each job, the stage it is at and who has it now. Open one to tick tasks, add files and move it on."
        actions={
          access.edit && (
            <Button size="sm" onPress={() => setCreating({ from: null })}>
              <Plus className="size-4" /> New project
            </Button>
          )
        }
      >
        <div className="flex flex-wrap gap-3 border-b border-line px-5 py-3">
          <ShopSearchField value={search} onChange={setSearch} label="Search by project, customer or phone" />
          <SelectInput ariaLabel="Show" value={filter} onChange={setFilter} options={PROJECT_FILTERS} className="w-56" />
        </div>
        <ListState error={error} loading={!data && !error} empty={data?.total === 0 ? (query ? "No projects match." : access.view ? "No projects here yet." : "No projects with a stage for you here.") : null} />
        {data && data.projects.length > 0 && (
          <ul className="divide-y divide-line">
            {data.projects.map((row) => (
              <li key={row.id}>
                <button type="button" onClick={() => setOpenId(row.id)} className="grid w-full gap-2 px-5 py-3 text-left hover:bg-canvas sm:grid-cols-[1fr_200px_140px] sm:items-center">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">
                      <span className="text-ink-muted">{row.code}</span> {row.name}
                    </p>
                    <p className="truncate text-xs text-ink-muted">
                      {[row.customerName, row.workflowName].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <div className="h-1.5 overflow-hidden rounded-full bg-canvas">
                      <div className="h-full rounded-full bg-ink" style={{ width: `${row.progress}%` }} />
                    </div>
                    <p className="mt-1 truncate text-xs text-ink-muted">
                      {row.progress}% · {row.current.length ? row.current.join(", ") : "—"}
                      {row.responsible.length ? ` · ${row.responsible.join(", ")}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 sm:justify-end">
                    {row.overdue && <AlertTriangle className="size-4 text-red-600" aria-label="A stage is overdue" />}
                    <div className="text-right">
                      <StatusBadge tone={PROJECT_STATUS[row.status].tone}>{PROJECT_STATUS[row.status].label}</StatusBadge>
                      <p className="mt-0.5 text-xs text-ink-muted">{row.status === "COMPLETED" ? "Done" : "Finish"} {formatDay(row.expectedFinish)}</p>
                    </div>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
        {data && <Pager page={data.page} pageSize={data.pageSize} total={data.total} onPage={setPage} />}
      </Card>
      {creating && access.edit && (
        <NewProjectDialog
          api={api}
          workflowsApi={workflowsApi}
          startFrom={creating.from}
          onClose={() => setCreating(null)}
          onNoWorkflow={() => {
            setCreating(null);
            onWorkflows();
          }}
          onCreated={(project) => {
            setCreating(null);
            setOpenId(project.id);
            reload();
          }}
        />
      )}
    </div>
  );
}
