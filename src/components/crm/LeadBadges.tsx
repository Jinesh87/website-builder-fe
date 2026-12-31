import type { LeadPriority, LeadStage } from "../../api/crm.ts";
import { PRIORITY_META, STAGE_META } from "./lead-labels.ts";

export function StagePill({ stage }: { stage: LeadStage }) {
  const meta = STAGE_META[stage];
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium ${meta.pill}`}>{meta.label}</span>;
}

export function PriorityPill({ priority }: { priority: LeadPriority }) {
  const meta = PRIORITY_META[priority];
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium ${meta.pill}`}>{meta.label}</span>;
}

export function TagChips({ tags }: { tags: string[] }) {
  if (!tags.length) return null;
  return (
    <span className="flex flex-wrap gap-1">
      {tags.map((tag) => (
        <span key={tag} className="rounded-md bg-canvas px-1.5 py-0.5 text-xs text-ink-body">
          {tag}
        </span>
      ))}
    </span>
  );
}
