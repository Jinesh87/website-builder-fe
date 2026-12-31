import { useState } from "react";
import { AlarmClock } from "lucide-react";
import type { Lead, LeadBoard as Board, LeadStage } from "../../api/crm.ts";
import { followUpWhen, STAGE_META } from "./lead-labels.ts";
import { PriorityPill } from "./LeadBadges.tsx";

type Props = {
  board: Board;
  onOpen: (lead: Lead) => void;
  /** Dropping a card on another column. */
  onMove: (lead: Lead, stage: LeadStage) => void;
};

function Card({ lead, onOpen, onDragStart, onDragEnd }: { lead: Lead; onOpen: () => void; onDragStart: () => void; onDragEnd: () => void }) {
  const next = lead.nextFollowUp;
  return (
    <button
      type="button"
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData("text/plain", lead.id);
        event.dataTransfer.effectAllowed = "move";
        onDragStart();
      }}
      onDragEnd={onDragEnd}
      onClick={onOpen}
      className="w-full cursor-grab rounded-lg border border-line bg-surface p-3 text-left shadow-sm hover:border-line-strong active:cursor-grabbing"
    >
      <div className="flex items-start justify-between gap-2">
        <div className={`min-w-0 text-sm text-ink ${lead.read ? "" : "font-semibold"}`}>
          {!lead.read && <span className="mr-1.5 inline-block size-2 rounded-full bg-brand align-middle" aria-label="Unread" />}
          {lead.name}
        </div>
        <PriorityPill priority={lead.priority} />
      </div>
      <div className="mt-0.5 truncate text-xs text-ink-muted">{lead.company ?? lead.subject}</div>
      {next && (
        <div className={`mt-2 flex items-center gap-1 text-xs ${next.overdue ? "font-medium text-rose-700" : "text-ink-body"}`} title={next.note}>
          <AlarmClock className="size-3.5 shrink-0" aria-hidden />
          <span className="truncate">{followUpWhen(next.dueAt)}</span>
        </div>
      )}
      <div className="mt-2 flex items-center justify-between text-xs text-ink-muted">
        <span>{lead.referenceId}</span>
        <span className="truncate">{lead.owner?.fullName ?? (lead.team ? lead.team.name : "Not assigned")}</span>
      </div>
    </button>
  );
}

/** Kanban: a column per stage. Drag a card to another column to move the lead. */
export default function LeadBoard({ board, onOpen, onMove }: Props) {
  const [dragging, setDragging] = useState<Lead | null>(null);
  const [over, setOver] = useState<LeadStage | null>(null);

  return (
    <div className="-mx-2 overflow-x-auto px-2 pb-2">
      <div className="flex min-w-max gap-3">
        {board.columns.map((column) => {
          const meta = STAGE_META[column.stage];
          const target = dragging && dragging.stage !== column.stage;
          return (
            <section
              key={column.stage}
              aria-label={meta.label}
              onDragOver={(event) => {
                if (!target) return;
                event.preventDefault();
                setOver(column.stage);
              }}
              onDragLeave={() => setOver((current) => (current === column.stage ? null : current))}
              onDrop={(event) => {
                event.preventDefault();
                setOver(null);
                if (dragging && target) onMove(dragging, column.stage);
                setDragging(null);
              }}
              className={`flex w-72 shrink-0 flex-col rounded-xl border bg-canvas/70 ${over === column.stage ? "border-brand ring-2 ring-brand/20" : "border-line"}`}
            >
              <header className="flex items-center gap-2 border-b border-line px-3 py-2.5">
                <span className={`size-2 rounded-full ${meta.dot}`} aria-hidden />
                <h3 className="text-sm font-medium text-ink">{meta.label}</h3>
                <span className="ml-auto rounded-full bg-surface px-2 text-xs text-ink-muted">{column.total}</span>
              </header>
              <div className="flex max-h-[calc(100vh-22rem)] min-h-32 flex-col gap-2 overflow-y-auto p-2">
                {column.items.map((lead) => (
                  <Card key={lead.id} lead={lead} onOpen={() => onOpen(lead)} onDragStart={() => setDragging(lead)} onDragEnd={() => { setDragging(null); setOver(null); }} />
                ))}
                {column.items.length === 0 && <p className="px-1 py-6 text-center text-xs text-ink-muted">{target ? "Drop here" : "No leads"}</p>}
                {column.total > column.items.length && (
                  <p className="px-1 py-1 text-center text-xs text-ink-muted">
                    +{column.total - column.items.length} more. Use the list to see them all.
                  </p>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
