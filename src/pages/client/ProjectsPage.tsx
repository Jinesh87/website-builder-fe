import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { FolderKanban } from "lucide-react";
import { projectRunsApi } from "../../api/project-runs.ts";
import { projectsApi } from "../../api/projects.ts";
import WebsiteFeaturePage from "../../components/app/WebsiteFeaturePage.tsx";
import ProjectsSection from "../../components/projects/ProjectsSection.tsx";
import WorkflowsSection from "../../components/projects/WorkflowsSection.tsx";
import { useWebsitePicker } from "../../hooks/use-website-picker.ts";

const TABS = [
  { id: "projects", label: "Projects" },
  { id: "workflows", label: "Workflow templates" },
] as const;
type Tab = (typeof TABS)[number]["id"];

/** Client "Projects" page (Apps → Projects): jobs run step by step, and the workflows they follow. */
export default function ProjectsPage() {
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
  const tab: Tab = searchParams.get("section") === "workflows" ? "workflows" : "projects";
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

  return (
    <div className="space-y-6">
      <div role="tablist" aria-label="Projects" className="flex gap-1 overflow-x-auto overflow-y-hidden border-b border-line">
        {TABS.map(({ id, label }) => (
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
      {tab === "projects" ? (
        <ProjectsSection key="projects" api={runsApi} workflowsApi={workflowsApi} websiteId={websiteId} onWorkflows={() => show("workflows")} />
      ) : (
        <WorkflowsSection api={workflowsApi} />
      )}
    </div>
  );
}
