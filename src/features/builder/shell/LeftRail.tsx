import { memo, type ComponentType, type ReactNode } from "react";
import { BookUp, Files, Images, Layers, LayoutTemplate, Plus, type LucideProps } from "lucide-react";
import AppTooltip from "../../../components/ui/AppTooltip.tsx";
import { AiSparklesIcon } from "../../../components/icons/AiSparklesIcon.tsx";
import { useMay } from "../../../auth/use-may.ts";
import { useEditor, type LeftPanelId } from "../editor-context.ts";
import AddPanel from "./panels/AddPanel.tsx";
import AssetsPanel from "./panels/AssetsPanel.tsx";
import LayersPanel from "./panels/LayersPanel.tsx";
import PagesPanel from "./panels/PagesPanel.tsx";
import PublishTemplatePanel from "./panels/PublishTemplatePanel.tsx";
import TemplatesPanel from "./panels/TemplatesPanel.tsx";

type PanelDef = {
  id: LeftPanelId;
  label: string;
  icon: ComponentType<LucideProps>;
  render: ComponentType;
  /** Only on Template Studio websites, for a Super Admin; the server enforces the same rule. */
  templateStudioOnly?: boolean;
};

const PANELS: PanelDef[] = [
  { id: "add", label: "Add sections", icon: Plus, render: AddPanel },
  { id: "pages", label: "Pages", icon: Files, render: PagesPanel },
  { id: "layers", label: "Layers", icon: Layers, render: LayersPanel },
  { id: "assets", label: "Assets", icon: Images, render: AssetsPanel },
  { id: "templates", label: "Templates", icon: LayoutTemplate, render: TemplatesPanel },
  {
    id: "publish-template",
    label: "Save to template gallery",
    icon: BookUp,
    render: PublishTemplatePanel,
    templateStudioOnly: true,
  },
];

function RailButton({
  label,
  active,
  disabled = false,
  dataTour,
  onClick,
  onMouseEnter,
  onFocus,
  children,
}: {
  label: string;
  active: boolean;
  disabled?: boolean;
  dataTour?: string;
  onClick: () => void;
  onMouseEnter?: () => void;
  onFocus?: () => void;
  children: ReactNode;
}) {
  return (
    <AppTooltip content={label} placement="right" offset={8}>
      <button
        type="button"
        data-tour={dataTour}
        aria-label={label}
        aria-pressed={active}
        disabled={disabled}
        onClick={onClick}
        onMouseEnter={onMouseEnter}
        onFocus={onFocus}
        className={`relative grid size-9 place-items-center rounded-ed transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
          active ? "bg-ed-accent-soft text-ed-accent" : "text-ed-muted hover:bg-ed-hover hover:text-ed-text"
        }`}
      >
        {children}
      </button>
    </AppTooltip>
  );
}

export default memo(function LeftRail() {
  const { leftPanel, setLeftPanel, aiOpen, setAiOpen, aiLock, role, website } = useEditor();
  // AI spends the owner's connects.
  const { isStaff } = useMay();
  const isAiSite = website.builderType === "AI" && !isStaff;
  const inTemplateStudio = role === "SUPER_ADMIN" && website.isTemplateStudio;
  const panels = PANELS.filter((panel) => !panel.templateStudioOnly || inTemplateStudio);
  const active = panels.find((panel) => panel.id === leftPanel);
  const Panel = active?.render;

  const preloadAi = () => {
    if (!isAiSite) return;
    void import("./AiDrawer.tsx");
  };

  return (
    <div className="z-(--z-ed-panel) flex h-full min-h-0 shrink-0 select-none">
      <nav aria-label="Editor tools" className="flex h-full min-h-0 w-13 shrink-0 flex-col items-center gap-1 border-r border-ed-border bg-ed-panel py-2 overflow-y-auto overscroll-contain">
        {panels.map(({ id, label, icon: Icon }) => (
          <RailButton
            key={id}
            label={label}
            dataTour={id === "add" ? "left-rail-add" : undefined}
            active={leftPanel === id}
            onClick={() => setLeftPanel(leftPanel === id ? null : id)}
          >
            <Icon className="size-4.5" strokeWidth={1.75} aria-hidden />
          </RailButton>
        ))}
        {isAiSite && (
          <>
            <span className="my-1 h-px w-6 shrink-0 bg-ed-border" aria-hidden />
            <RailButton
              label="AI assistant"
              dataTour="left-rail-ai"
              active={aiOpen}
              disabled={aiLock !== null}
              onClick={() => setAiOpen(!aiOpen)}
              onMouseEnter={preloadAi}
              onFocus={preloadAi}
            >
              <AiSparklesIcon className="size-4.5" variant="glossy" aria-hidden />
            </RailButton>
          </>
        )}
      </nav>
      {active && Panel && (
        <aside
          aria-label={active.label}
          className={`relative flex h-full min-h-0 ${leftPanel === "add" ? "w-[400px]" : "w-72"} shrink-0 flex-col border-r border-ed-border bg-ed-panel overflow-hidden transition-[width] duration-150`}
        >
          <div inert={aiLock !== null} className={`flex min-h-0 flex-1 flex-col ${aiLock ? "opacity-40" : ""}`}>
            <Panel />
          </div>
          {aiLock && (
            <p role="status" className="absolute inset-x-3 top-3 rounded-ed border border-ed-border bg-ed-panel px-3 py-2 text-ed-xs text-ed-text shadow-ed-pop">
              {aiLock === "thinking"
                ? "AI is thinking. Editing unlocks when it replies."
                : aiLock === "building"
                  ? "AI is building. Editing unlocks when it finishes."
                  : "Apply or discard the AI changes to keep editing."}
            </p>
          )}
        </aside>
      )}
    </div>
  );
});
