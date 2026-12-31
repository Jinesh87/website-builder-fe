import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { FolderKanban } from "lucide-react";
import { projectRunsApi } from "../../api/project-runs.ts";
import { projectsApi } from "../../api/projects.ts";
import WebsiteFeaturePage from "../../components/app/WebsiteFeaturePage.tsx";
import { useProjectAccess } from "../../components/projects/project-access.ts";
import ProjectReportSection from "../../components/projects/ProjectReportSection.tsx";
import ProjectsSection from "../../components/projects/ProjectsSection.tsx";
import StaffProjects from "../../components/projects/StaffProjects.tsx";
import WorkflowsSection from "../../components/projects/WorkflowsSection.tsx";
import { useWebsitePicker } from "../../hooks/use-website-picker.ts";

const TABS = [
  { id: "projects", label: "Projects" },
  { id: "workflows", label: "Workflow templates" },
  { id: "reports", label: "Reports" },
] as const;
type Tab = (typeof TABS)[number]["id"];

/** "Projects" page (Apps → Projects): jobs run step by step, the workflows they follow, and the reports. Staff see the parts they were given. */
export default function ProjectsPage() {
  const { isStaff } = useProjectAccess();
  return isStaff ? <StaffProjects>{(website) => <ProjectsPanel key={website.id} websiteId={website.id} />}</StaffProjects> : <OwnerProjects />;
}

function OwnerProjects() {
  const picker = useWebsitePicker("projects:selectedWebsiteId", () => true, "projects");
  return (
    <WebsiteFeaturePage
      title="Projects"
      describeOne={(name) => `Projects and workflows of ${name}.`}
      describeMany="Choose a website to see its projects and workflows."
      empty={{ icon: FolderKanban, title: "No websites yet", text: "Create a website first, then run your projects here." }}
      picker={picker}
    >
      {(website) => <ProjectsPanel key={website.id} websiteId={website.id} />}
    </WebsiteFeaturePage>
  );
}

function ProjectsPanel({ websiteId }: { websiteId: string }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const access = useProjectAccess();
  const tabs = TABS.filter(({ id }) => id === "projects" || (id === "workflows" ? access.edit : access.reports));
  const tab: Tab = tabs.find(({ id }) => id === searchParams.get("section"))?.id ?? "projects";
  const workflowsApi = useMemo(() => projectsApi(websiteId), [websiteId]);
  const runsApi = useMemo(() => projectRunsApi(websiteId), [websiteId]);
  const show = (next: Tab) =>
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        params.set("section", next);
        return params;
      },
      { replace: true },
    );

  const openProject = (id: string) =>
    setSearchParams((current) => {
      const params = new URLSearchParams(current);
      params.set("section", "projects");
      params.set("project", id);
      return params;
    });

  return (
    <div className="space-y-6">
      {tabs.length > 1 && (
        <div role="tablist" aria-label="Projects" className="flex gap-1 overflow-x-auto overflow-y-hidden border-b border-line">
          {tabs.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => show(id)}
              className={`relative -mb-px whitespace-nowrap border-b-2 px-3 py-2 text-sm transition-colors ${tab === id ? "border-ink font-medium text-ink" : "border-transparent text-ink-muted hover:text-ink"}`}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {tab === "projects" ? (
        <ProjectsSection key="projects" api={runsApi} workflowsApi={workflowsApi} websiteId={websiteId} onWorkflows={() => show("workflows")} />
      ) : tab === "reports" ? (
        <ProjectReportSection websiteId={websiteId} onOpen={openProject} />
      ) : (
        <WorkflowsSection api={workflowsApi} />
      )}
    </div>
  );
}
