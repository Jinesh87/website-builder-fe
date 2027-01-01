import { AlarmClock, ArrowRight, CalendarDays, CircleCheck, CircleDot, CircleX, FileText, Mail, MessageCircle, Paperclip, Pencil, Phone, Plus, StickyNote, UserCheck, UserRound } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { LeadActivity, LeadStage } from "../../api/crm.ts";
import { formatWhen } from "../enquiries/enquiry-labels.ts";
import { ACTIVITY_LABEL, STAGE_META } from "./lead-labels.ts";

const ICON: Record<string, LucideIcon> = {
  CREATED: Plus,
  UPDATED: Pencil,
  STAGE_CHANGED: ArrowRight,
  ASSIGNED: UserRound,
  CALL: Phone,
  MEETING: CalendarDays,
  EMAIL_LOGGED: Mail,
  REPLY_SENT: Mail,
  WHATSAPP_LOGGED: MessageCircle,
  NOTE: StickyNote,
  FOLLOW_UP_SET: AlarmClock,
  FOLLOW_UP_DONE: CircleCheck,
  FOLLOW_UP_REMOVED: CircleX,
  CONVERTED: UserCheck,
  FILE_ADDED: Paperclip,
  FILE_REMOVED: Paperclip,
  QUOTATION_ADDED: FileText,
};

const stageName = (value: unknown) => (typeof value === "string" && value in STAGE_META ? STAGE_META[value as LeadStage].label : String(value ?? ""));

/** Everything that happened to the lead, newest first, with who did it. */
export default function LeadTimeline({ activity }: { activity: LeadActivity[] }) {
  if (!activity.length) return <p className="text-sm text-ink-muted">Nothing yet.</p>;
  return (
    <ol className="relative space-y-4 border-l border-line pl-5">
      {activity.map((item) => {
        const Icon = ICON[item.kind] ?? CircleDot;
        const stage = item.kind === "STAGE_CHANGED" && item.meta ? `${stageName(item.meta.from)} → ${stageName(item.meta.to)}` : item.kind === "STATUS_CHANGED" ? item.body : null;
        const body = item.kind === "STATUS_CHANGED" ? null : item.body;
        return (
          <li key={item.id} className="relative">
            <span className="absolute -left-[29px] top-0 grid size-6 place-items-center rounded-full border border-line bg-surface text-ink-muted">
              <Icon className="size-3.5" aria-hidden />
            </span>
            <div className="text-sm text-ink">
              <span className="font-medium">{ACTIVITY_LABEL[item.kind] ?? item.kind}</span>
              {stage && <span className="text-ink-body">: {stage}</span>}
            </div>
            {body && <p className="mt-0.5 whitespace-pre-wrap text-sm text-ink-body">{body}</p>}
            <div className="mt-0.5 text-xs text-ink-muted">
              {item.actorName ?? "Automatic"} · {formatWhen(item.createdAt)}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
