import type { LeadOrigin, LeadPriority, LeadSource, LeadStage, LoggedKind, LeadSort } from "../../api/crm.ts";

export const LEAD_STAGES: LeadStage[] = ["NEW", "CONTACTED", "QUALIFIED", "PROPOSAL_SENT", "NEGOTIATION", "WON", "LOST", "ON_HOLD", "SPAM"];

export const STAGE_META: Record<LeadStage, { label: string; pill: string; dot: string }> = {
  NEW: { label: "New", pill: "border-brand/25 bg-brand-soft text-brand", dot: "bg-brand" },
  CONTACTED: { label: "Contacted", pill: "border-sky-200 bg-sky-50 text-sky-700", dot: "bg-sky-500" },
  QUALIFIED: { label: "Qualified", pill: "border-indigo-200 bg-indigo-50 text-indigo-700", dot: "bg-indigo-500" },
  PROPOSAL_SENT: { label: "Proposal sent", pill: "border-violet-200 bg-violet-50 text-violet-700", dot: "bg-violet-500" },
  NEGOTIATION: { label: "Negotiation", pill: "border-amber-200 bg-amber-50 text-amber-700", dot: "bg-amber-500" },
  WON: { label: "Won", pill: "border-emerald-200 bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
  LOST: { label: "Lost", pill: "border-rose-200 bg-rose-50 text-rose-700", dot: "bg-rose-500" },
  ON_HOLD: { label: "On hold", pill: "border-zinc-200 bg-zinc-50 text-zinc-600", dot: "bg-zinc-400" },
  SPAM: { label: "Spam", pill: "border-line bg-canvas text-ink-muted", dot: "bg-zinc-300" },
};

export const SOURCE_LABEL: Record<LeadSource, string> = {
  WEBSITE: "Website",
  WHATSAPP: "WhatsApp",
  PHONE: "Phone",
  EMAIL: "Email",
  SOCIAL_MEDIA: "Social media",
  MANUAL: "Manual entry",
};
export const LEAD_SOURCES = Object.keys(SOURCE_LABEL) as LeadSource[];

export const ORIGIN_LABEL: Record<LeadOrigin, string> = {
  CONTACT_FORM: "Contact form",
  QUOTE_REQUEST: "Quote request",
  PRICE_REQUEST: "Price request",
  MANUAL: "Added by hand",
  WHATSAPP: "WhatsApp message",
};

export const PRIORITY_META: Record<LeadPriority, { label: string; pill: string }> = {
  HIGH: { label: "High", pill: "bg-rose-50 text-rose-700 border-rose-200" },
  MEDIUM: { label: "Medium", pill: "bg-amber-50 text-amber-700 border-amber-200" },
  LOW: { label: "Low", pill: "bg-zinc-50 text-zinc-600 border-zinc-200" },
};
export const LEAD_PRIORITIES: LeadPriority[] = ["HIGH", "MEDIUM", "LOW"];

export const LOG_KINDS: { value: LoggedKind; label: string }[] = [
  { value: "CALL", label: "Call" },
  { value: "MEETING", label: "Meeting" },
  { value: "WHATSAPP_LOGGED", label: "WhatsApp" },
  { value: "EMAIL_LOGGED", label: "Email" },
  { value: "NOTE", label: "Note" },
];

export const SORT_OPTIONS: { value: LeadSort; label: string }[] = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "updated", label: "Recently updated" },
  { value: "priority", label: "Priority" },
  { value: "name", label: "Name A–Z" },
];

/** What each history entry says. */
export const ACTIVITY_LABEL: Record<string, string> = {
  CREATED: "Lead added",
  UPDATED: "Details changed",
  STAGE_CHANGED: "Stage changed",
  ASSIGNED: "Owner changed",
  CALL: "Call",
  MEETING: "Meeting",
  EMAIL_LOGGED: "Email",
  WHATSAPP_LOGGED: "WhatsApp",
  NOTE: "Note",
  REPLY_SENT: "Reply emailed",
  STATUS_CHANGED: "Status changed",
  EMAIL_SENT: "Enquiry emailed to the business",
  EMAIL_NOT_SENT: "Enquiry email not sent",
  FOLLOW_UP_SET: "Follow-up planned",
  FOLLOW_UP_DONE: "Follow-up done",
  FOLLOW_UP_REMOVED: "Follow-up removed",
  CONVERTED: "Became a customer",
  FILE_ADDED: "Files added",
  FILE_REMOVED: "File removed",
  QUOTATION_ADDED: "Quotation made",
};

export const FOLLOW_UP_FILTERS: { value: "OVERDUE" | "TODAY" | "NONE"; label: string }[] = [
  { value: "OVERDUE", label: "Overdue follow-up" },
  { value: "TODAY", label: "Follow-up due today" },
  { value: "NONE", label: "Open, nothing planned" },
];

/** "Today, 4:30 pm", "Tomorrow, 10:00 am", "Mon 5 Jan, 9:00 am". */
export function followUpWhen(iso: string, now = new Date()): string {
  const date = new Date(iso);
  const time = date.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
  const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diff = Math.round((day(date) - day(now)) / 86_400_000);
  if (diff === 0) return `Today, ${time}`;
  if (diff === 1) return `Tomorrow, ${time}`;
  if (diff === -1) return `Yesterday, ${time}`;
  const sameYear = date.getFullYear() === now.getFullYear();
  return `${date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", ...(sameYear ? {} : { year: "numeric" }) })}, ${time}`;
}

export const ROLE_LABEL = { ADMIN: "Owner", MANAGER: "Manager", STAFF: "Staff" } as const;
