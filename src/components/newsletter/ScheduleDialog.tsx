import { useState } from "react";
import { CalendarClock } from "lucide-react";
import CommonModal from "../ui/CommonModal.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import { plural } from "./newsletter-labels.ts";

/** "2026-12-20T09:30" in the browser's own time zone, for a datetime-local input. */
function localValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Tomorrow at 10 am: a sensible first suggestion. */
function suggestion(current: string | null): Date {
  if (current && new Date(current).getTime() > Date.now()) return new Date(current);
  const next = new Date();
  next.setDate(next.getDate() + 1);
  next.setHours(10, 0, 0, 0);
  return next;
}

export function formatSendTime(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Pick the date and time a newsletter goes out. */
export default function ScheduleDialog({
  isOpen,
  current,
  subscribed,
  isPending,
  error,
  onSchedule,
  onClose,
}: {
  isOpen: boolean;
  /** The time it's scheduled for now, if any. */
  current: string | null;
  subscribed: number;
  isPending: boolean;
  error: string | null;
  onSchedule: (sendAt: Date) => void;
  onClose: () => void;
}) {
  const [value, setValue] = useState(() => localValue(suggestion(current)));
  const chosen = value ? new Date(value) : null;
  const valid = chosen !== null && !Number.isNaN(chosen.getTime()) && chosen.getTime() > Date.now() + 60_000;

  return (
    <CommonModal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      headerDetails={{
        icon: <CalendarClock className="size-4.5" />,
        title: current ? "Change the send time" : "Schedule this newsletter",
      }}
      primaryAction={{
        label: current ? "Update time" : "Schedule",
        onPress: () => chosen && onSchedule(chosen),
        isPending,
        isDisabled: !valid || isPending,
      }}
      secondaryAction={{ label: "Cancel", onPress: onClose }}
    >
      <div className="space-y-3">
        <label className="block text-sm font-medium text-ink" htmlFor="newsletter-send-at">
          Send on
        </label>
        <input
          id="newsletter-send-at"
          type="datetime-local"
          value={value}
          min={localValue(new Date(Date.now() + 2 * 60_000))}
          onChange={(event) => setValue(event.target.value)}
          className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
        />
        <p className="text-xs text-ink-muted">
          {valid && chosen
            ? `Goes to your ${plural(subscribed, "subscriber")} on ${formatSendTime(chosen.toISOString())}. You can still edit it, change the time or cancel until then.`
            : "Pick a time at least a couple of minutes from now."}
        </p>
        {error && <FormAlert status="danger">{error}</FormAlert>}
      </div>
    </CommonModal>
  );
}
