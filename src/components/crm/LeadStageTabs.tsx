import type { LeadPage, LeadStage } from "../../api/crm.ts";
import { LEAD_STAGES, STAGE_META } from "./lead-labels.ts";

type Tab = LeadStage | "ALL";

/** All, then every stage with its count; scrolls sideways on a phone. */
export default function LeadStageTabs({ value, counts, onChange }: { value: Tab; counts: LeadPage["counts"] | null; onChange: (tab: Tab) => void }) {
  const tabs: { key: Tab; label: string; dot?: string }[] = [{ key: "ALL", label: "All" }, ...LEAD_STAGES.map((stage) => ({ key: stage, label: STAGE_META[stage].label, dot: STAGE_META[stage].dot }))];
  return (
    <div role="tablist" aria-label="Lead stages" className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
      {tabs.map((tab) => {
        const active = value === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.key)}
            className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors ${
              active ? "border-ink bg-ink text-white" : "border-line bg-surface text-ink hover:border-ink/40"
            }`}
          >
            {tab.dot && <span className={`size-2 rounded-full ${tab.dot}`} aria-hidden />}
            {tab.label}
            {counts && <span className={`text-xs ${active ? "text-white/70" : "text-ink-muted"}`}>{counts[tab.key]}</span>}
          </button>
        );
      })}
    </div>
  );
}
