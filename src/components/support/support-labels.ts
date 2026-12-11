import type { TicketPriority, TicketStatus } from "../../api/support.ts";
import type { SelectOption } from "../ui/SelectInput.tsx";

export const STATUS_META: Record<TicketStatus, { label: string; className: string }> = {
  OPEN: { label: "Open", className: "bg-blue-50 text-blue-700" },
  IN_PROGRESS: { label: "In progress", className: "bg-violet-50 text-violet-700" },
  WAITING_ON_CUSTOMER: { label: "Waiting on customer", className: "bg-amber-50 text-amber-700" },
  RESOLVED: { label: "Resolved", className: "bg-emerald-50 text-emerald-700" },
  CLOSED: { label: "Closed", className: "bg-canvas text-ink-muted" },
};

export const PRIORITY_META: Record<TicketPriority, { label: string; className: string }> = {
  LOW: { label: "Low", className: "text-ink-muted" },
  MEDIUM: { label: "Medium", className: "text-ink-body" },
  HIGH: { label: "High", className: "text-orange-600 font-medium" },
  URGENT: { label: "Urgent", className: "text-red-600 font-semibold" },
};

export const STATUS_OPTIONS: SelectOption<TicketStatus>[] = (Object.keys(STATUS_META) as TicketStatus[]).map((value) => ({
  value,
  label: STATUS_META[value].label,
}));

export const PRIORITY_OPTIONS: SelectOption<TicketPriority>[] = (Object.keys(PRIORITY_META) as TicketPriority[]).map((value) => ({
  value,
  label: PRIORITY_META[value].label,
}));

/** Status tabs on the Tickets page. "ACTIVE" is everything not resolved or closed. */
export type StatusTab = TicketStatus | "ACTIVE" | "ALL";

export const STATUS_TABS: { key: StatusTab; label: string }[] = [
  { key: "ACTIVE", label: "Active" },
  { key: "OPEN", label: "Open" },
  { key: "IN_PROGRESS", label: "In progress" },
  { key: "WAITING_ON_CUSTOMER", label: "Waiting" },
  { key: "RESOLVED", label: "Resolved" },
  { key: "CLOSED", label: "Closed" },
  { key: "ALL", label: "All" },
];

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Same limits as the server: 15 MB a file, 5 files a message, these types. */
export const MAX_FILE_MB = 15;
export const MAX_FILES = 5;
export const FILE_ACCEPT =
  ".jpg,.jpeg,.png,.gif,.webp,.heic,.heif,.pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.zip,.mp4,.m4v,.mov,.webm,.3gp,.mkv,.avi";
