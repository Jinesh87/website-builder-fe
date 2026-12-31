import { useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import type { CrmMeta, FollowUpFilter, LeadFilter, LeadOrigin, LeadPriority, LeadSort, LeadSource } from "../../api/crm.ts";
import SelectInput from "../ui/SelectInput.tsx";
import { FOLLOW_UP_FILTERS, LEAD_PRIORITIES, LEAD_SOURCES, ORIGIN_LABEL, PRIORITY_META, SORT_OPTIONS, SOURCE_LABEL } from "./lead-labels.ts";

const ANY = "ANY";
const inputClass = "h-9 rounded-lg border border-line bg-surface px-3 text-sm text-ink";

type Props = {
  meta: CrmMeta;
  filter: LeadFilter;
  search: string;
  onSearch: (value: string) => void;
  onChange: (patch: LeadFilter) => void;
};

/** Search always shows; the other filters fold away on a phone. */
export default function LeadFilters({ meta, filter, search, onSearch, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const active = [filter.source, filter.origin, filter.priority, filter.followUp, filter.tag, filter.owner, filter.team, filter.websiteId, filter.from, filter.to].filter(Boolean).length;
  const pick = <T extends string>(value: T) => (value === ANY ? undefined : value);
  const manager = meta.role !== "STAFF";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-52 flex-1">
          <span className="sr-only">Search leads</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
          <input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Name, phone, email, company or ENQ number" className={`${inputClass} w-full pl-9`} />
        </label>
        <SelectInput ariaLabel="Sort" value={filter.sort ?? "newest"} onChange={(sort: LeadSort) => onChange({ sort })} options={SORT_OPTIONS} className="min-w-40" />
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className={`flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm md:hidden ${active ? "border-brand text-brand" : "border-line text-ink"}`}
        >
          <SlidersHorizontal className="size-4" aria-hidden /> Filters{active ? ` (${active})` : ""}
        </button>
      </div>
      <div className={`flex-wrap items-end gap-2 md:flex ${open ? "flex" : "hidden"}`}>
        <SelectInput
          ariaLabel="Source"
          value={filter.source ?? ANY}
          onChange={(value: string) => onChange({ source: pick(value) as LeadSource | undefined })}
          options={[{ value: ANY, label: "Any source" }, ...LEAD_SOURCES.map((value) => ({ value, label: SOURCE_LABEL[value] }))]}
          className="min-w-36"
        />
        <SelectInput
          ariaLabel="Form"
          value={filter.origin ?? ANY}
          onChange={(value: string) => onChange({ origin: pick(value) as LeadOrigin | undefined })}
          options={[{ value: ANY, label: "Any form" }, ...(Object.keys(ORIGIN_LABEL) as LeadOrigin[]).map((value) => ({ value, label: ORIGIN_LABEL[value] }))]}
          className="min-w-36"
        />
        <SelectInput
          ariaLabel="Priority"
          value={filter.priority ?? ANY}
          onChange={(value: string) => onChange({ priority: pick(value) as LeadPriority | undefined })}
          options={[{ value: ANY, label: "Any priority" }, ...LEAD_PRIORITIES.map((value) => ({ value, label: PRIORITY_META[value].label }))]}
          className="min-w-36"
        />
        <SelectInput
          ariaLabel="Follow-up"
          value={filter.followUp ?? ANY}
          onChange={(value: string) => onChange({ followUp: pick(value) as FollowUpFilter | undefined })}
          options={[{ value: ANY, label: "Any follow-up" }, ...FOLLOW_UP_FILTERS]}
          className="min-w-44"
        />
        {meta.tags.length > 0 && (
          <SelectInput
            ariaLabel="Tag"
            value={filter.tag ?? ANY}
            onChange={(value: string) => onChange({ tag: pick(value) })}
            options={[{ value: ANY, label: "Any tag" }, ...meta.tags.map((value) => ({ value, label: value }))]}
            className="min-w-32"
          />
        )}
        {manager && (
          <SelectInput
            ariaLabel="Owner"
            value={filter.owner ?? ANY}
            onChange={(value: string) => onChange({ owner: pick(value) })}
            options={[
              { value: ANY, label: "Anyone" },
              { value: "me", label: "My leads" },
              { value: "none", label: "Not assigned" },
              ...meta.people.filter((person) => person.id !== meta.me.id).map((person) => ({ value: person.id, label: person.fullName })),
            ]}
            className="min-w-36"
          />
        )}
        {meta.teams.length > 0 && (
          <SelectInput
            ariaLabel="Team"
            value={filter.team ?? ANY}
            onChange={(value: string) => onChange({ team: pick(value) })}
            options={[{ value: ANY, label: "Any team" }, { value: "none", label: "No team" }, ...meta.teams.map((team) => ({ value: team.id, label: team.name }))]}
            className="min-w-36"
          />
        )}
        {meta.websites.length > 1 && (
          <SelectInput
            ariaLabel="Website"
            value={filter.websiteId ?? ANY}
            onChange={(value: string) => onChange({ websiteId: pick(value) })}
            options={[{ value: ANY, label: "All websites" }, ...meta.websites.map((site) => ({ value: site.id, label: site.name }))]}
            className="min-w-40"
          />
        )}
        <label className="flex flex-col gap-1 text-xs text-ink-muted">
          Received from
          <input type="date" value={filter.from ?? ""} max={filter.to} onChange={(event) => onChange({ from: event.target.value || undefined })} className={inputClass} />
        </label>
        <label className="flex flex-col gap-1 text-xs text-ink-muted">
          to
          <input type="date" value={filter.to ?? ""} min={filter.from} onChange={(event) => onChange({ to: event.target.value || undefined })} className={inputClass} />
        </label>
        {active > 0 && (
          <button
            type="button"
            className="h-9 px-2 text-sm font-medium text-brand hover:underline"
            onClick={() => onChange({ source: undefined, origin: undefined, priority: undefined, followUp: undefined, tag: undefined, owner: undefined, team: undefined, websiteId: undefined, from: undefined, to: undefined })}
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
