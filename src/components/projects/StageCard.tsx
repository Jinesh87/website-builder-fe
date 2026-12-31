import { useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, GripVertical, Trash2 } from "lucide-react";
import type { ProjectPeople, WorkflowStage } from "../../api/projects.ts";
import SelectInput from "../ui/SelectInput.tsx";
import TextAreaInput from "../ui/TextAreaInput.tsx";
import TextInput from "../ui/TextInput.tsx";
import TeamSelect from "../team/TeamSelect.tsx";
import { CheckRow } from "../accounts/accounts-ui.tsx";
import { personOptions } from "./project-access.ts";
import type { StageLock } from "./stage-locks.ts";
import { APPROVALS, BILLING, daysText, FILES, REMINDERS } from "./workflow-draft.ts";

type Props = {
  stage: WorkflowStage;
  index: number;
  canMoveUp: boolean;
  canMoveDown: boolean;
  canRemove: boolean;
  /** Shows the On box, to skip a stage but keep it. */
  canSkip: boolean;
  /** In a running project: what can't change on this stage any more. */
  lock: StageLock | null;
  /** The first stage that is on: it has nothing before it to wait for. */
  isFirstOn: boolean;
  people: ProjectPeople;
  onChange: (stage: WorkflowStage) => void;
  onMove: (to: number) => void;
  onRemove: () => void;
  /** Drag and drop: the parent tracks which card is being dragged. */
  drag: { onStart: () => void; onOver: () => void; onEnd: () => void; dragging: boolean };
};

const iconButton = "grid size-8 place-items-center rounded-lg text-ink-muted hover:bg-canvas hover:text-ink disabled:opacity-30";
const wholeNumber = (text: string, max: number) => (text.trim() === "" ? null : Math.min(max, Math.max(0, Math.floor(Number(text) || 0))));

/** One stage of a workflow: name and on/off in the header, the settings when opened. */
export default function StageCard({ stage, index, canMoveUp, canMoveDown, canRemove, canSkip, lock, isFirstOn, people, onChange, onMove, onRemove, drag }: Props) {
  const [open, setOpen] = useState(!stage.name);
  const done = lock?.done ?? false;
  const movable = !lock?.label;
  const set = <Key extends keyof WorkflowStage>(key: Key, value: WorkflowStage[Key]) => onChange({ ...stage, [key]: value });
  const taskCount = stage.tasks.filter((task) => task.trim()).length;
  const owner = people.people.find((person) => person.id === stage.ownerUserId)?.fullName ?? stage.ownerTeam;
  const parallel = !stage.waitsForPrevious && !isFirstOn;
  const facts = stage.enabled
    ? [
        stage.days != null && daysText(stage.days),
        owner,
        stage.approval !== "none" && (stage.approval === "customer" ? "Customer approves" : "Team approves"),
        stage.billing === "milestone" ? `Bill ${stage.billPercent}%` : stage.billing === "wip" ? `WIP ${stage.billPercent}%` : stage.billing !== "none" && BILLING.find((b) => b.value === stage.billing)?.label,
        taskCount > 0 && `${taskCount} ${taskCount === 1 ? "task" : "tasks"}`,
      ].filter(Boolean)
    : ["Turned off: skipped"];

  return (
    <li
      onDragOver={(event) => {
        event.preventDefault();
        drag.onOver();
      }}
      className={`rounded-xl border bg-surface transition-opacity ${drag.dragging ? "border-ed-accent opacity-50" : "border-line"} ${stage.enabled ? "" : "opacity-60"}`}
    >
      {parallel && stage.enabled && <p className="border-b border-line bg-canvas px-4 py-1 text-xs text-ink-muted">Runs at the same time as the stage above</p>}
      <div className="flex flex-wrap items-center gap-2 px-3 py-2.5">
        <span draggable={movable} onDragStart={drag.onStart} onDragEnd={drag.onEnd} className={movable ? "cursor-grab text-ink-muted active:cursor-grabbing" : "text-ink-muted opacity-30"} title={movable ? "Drag to reorder" : "Started stages stay in place"} aria-hidden>
          <GripVertical className="size-4" />
        </span>
        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-ink text-xs font-semibold text-white">{index + 1}</span>
        <input
          aria-label={`Stage ${index + 1} name`}
          value={stage.name}
          onChange={(event) => set("name", event.target.value)}
          placeholder="Stage name, e.g. Planning"
          maxLength={60}
          disabled={done}
          className="h-9 min-w-0 flex-1 basis-[calc(100%-5rem)] rounded-lg sm:basis-40 border border-transparent bg-transparent px-2 text-sm font-medium text-ink hover:border-ed-border focus:border-ed-accent focus:outline-none"
        />
        <div className="ml-auto flex min-w-0 items-center gap-2 sm:max-w-[65%]">
          <span className="hidden truncate text-xs text-ink-muted md:block">{facts.join(" · ")}</span>
          {lock?.label && <span className="rounded-full bg-canvas px-2 py-0.5 text-xs text-ink-muted">{lock.label}</span>}
          {canSkip && <label className="flex items-center gap-1.5 text-xs text-ink-muted" title="Turn off an optional stage to skip it">
            <input type="checkbox" className="size-4 accent-ink" checked={stage.enabled} onChange={(event) => set("enabled", event.target.checked)} aria-label={`Stage ${index + 1} on`} />
            On
          </label>}
          <button type="button" className={iconButton} disabled={!canMoveUp} onClick={() => onMove(index - 1)} aria-label="Move up">
            <ArrowUp className="size-4" />
          </button>
          <button type="button" className={iconButton} disabled={!canMoveDown} onClick={() => onMove(index + 1)} aria-label="Move down">
            <ArrowDown className="size-4" />
          </button>
          <button type="button" className={iconButton} disabled={!canRemove || Boolean(lock?.keep)} onClick={onRemove} aria-label="Remove stage" title={lock?.keep ? `Can't be removed: ${lock.keep.toLowerCase()}` : undefined}>
            <Trash2 className="size-4" />
          </button>
          <button type="button" className={iconButton} onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? "Close stage" : "Open stage"}>
            <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
        </div>
      </div>
      {open && (
        <div className="space-y-4 border-t border-line px-4 py-4">
          {done && <p className="text-xs text-ink-muted">This stage is finished. Only its billing can still be set{lock?.billing ? ", and it has bills or claim lines already" : ""}.</p>}
          {!done && lock?.billing && <p className="text-xs text-ink-muted">Billing can&apos;t change: this stage has bills or claim lines.</p>}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <TextInput label="Expected days" name="days" isDisabled={done} value={stage.days == null ? "" : String(stage.days)} onChange={(v) => set("days", wholeNumber(v, 999))} />
            <SelectInput
              label="Responsible person"
              isDisabled={done}
              value={stage.ownerUserId ?? ""}
              onChange={(v) => set("ownerUserId", v || null)}
              options={[{ value: "", label: "Nobody yet" }, ...personOptions(people.people)]}
            />
            <TeamSelect label="Team / department" isDisabled={done} value={stage.ownerTeam ?? ""} onChange={(v) => set("ownerTeam", v)} teams={people.teams} />
            <SelectInput label="Approval" isDisabled={done || lock?.approval} value={stage.approval} onChange={(v) => set("approval", v)} options={APPROVALS} />
            <SelectInput label="Files" isDisabled={done} value={stage.files} onChange={(v) => set("files", v)} options={lock?.hasFiles ? FILES.filter((item) => item.value !== "off") : FILES} />
            <SelectInput label="Billing" isDisabled={lock?.billing} value={stage.billing} onChange={(v) => set("billing", v)} options={BILLING} />
            {(stage.billing === "milestone" || stage.billing === "wip") && (
              <TextInput label={stage.billing === "wip" ? "Stage share (% of price)" : "Bill (% of price)"} name="bill" isDisabled={lock?.billing} value={stage.billPercent ? String(stage.billPercent) : ""} onChange={(v) => set("billPercent", wholeNumber(v, 100) ?? 0)} />
            )}
            <SelectInput
              label="Reminder"
              isDisabled={done}
              value={stage.remindBeforeDays == null ? "" : String(stage.remindBeforeDays)}
              onChange={(v) => set("remindBeforeDays", v === "" ? null : Number(v))}
              options={REMINDERS}
            />
          </div>
          <TextAreaInput label="Tasks (one per line)" name="tasks" isDisabled={done} rows={3} value={stage.tasks.join("\n")} onChange={(v) => set("tasks", v.split("\n").slice(0, 40))} />
          {!done && <div className="grid gap-2 sm:grid-cols-2">
            <CheckRow checked={stage.remindOverdue} onChange={(v) => set("remindOverdue", v)}>Remind the responsible person while it is overdue</CheckRow>
            {!isFirstOn && !lock?.label && (
              <CheckRow checked={stage.waitsForPrevious} onChange={(v) => set("waitsForPrevious", v)}>
                Waits for earlier stages to finish (untick to run alongside the stage above)
              </CheckRow>
            )}
          </div>}
        </div>
      )}
    </li>
  );
}
