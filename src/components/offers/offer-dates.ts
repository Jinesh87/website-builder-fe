/** Offer times are entered and shown in Indian time, whatever the browser's time zone. */

const IST = "Asia/Kolkata";
const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const dateFormat = new Intl.DateTimeFormat("en-CA", { timeZone: IST });
const timeFormat = new Intl.DateTimeFormat("en-GB", { timeZone: IST, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const whenFormat = new Intl.DateTimeFormat("en-IN", {
  timeZone: IST,
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

/** { date: "2026-12-15", time: "14:30" } in Indian time. */
export function istParts(iso: string | Date): { date: string; time: string } {
  const at = typeof iso === "string" ? new Date(iso) : iso;
  return { date: dateFormat.format(at), time: timeFormat.format(at) };
}

/** An Indian date and time as an ISO instant, or null when either is missing or invalid. */
export function istToIso(date: string, time: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return null;
  const at = new Date(`${date}T${time}:00+05:30`);
  return Number.isNaN(at.getTime()) ? null : at.toISOString();
}

/** "Tue, 15 Dec 2026, 2:30 pm" */
export function formatWhen(iso: string): string {
  const part = Object.fromEntries(whenFormat.formatToParts(new Date(iso)).map((item) => [item.type, item.value]));
  return `${part.weekday}, ${part.day} ${part.month} ${part.year}, ${part.hour}:${part.minute} ${String(part.dayPeriod).toLowerCase()}`;
}

/** "in 3 days", "in 5 hours", "in 20 minutes" (or "now"). */
export function fromNow(iso: string, now = Date.now()): string {
  const ms = new Date(iso).getTime() - now;
  if (ms <= MINUTE) return "now";
  const [count, unit] = ms >= 2 * DAY ? [Math.round(ms / DAY), "day"] : ms >= 2 * HOUR ? [Math.round(ms / HOUR), "hour"] : [Math.max(1, Math.round(ms / MINUTE)), "minute"];
  return `in ${count} ${unit}${count === 1 ? "" : "s"}`;
}

/** Default window for a new offer: from the next half hour (whole or half hours in Indian time), for a week. */
export function defaultWindow(now = new Date()): { start: { date: string; time: string }; end: { date: string; time: string } } {
  const start = new Date(Math.ceil(now.getTime() / (30 * MINUTE)) * 30 * MINUTE);
  return { start: istParts(start), end: istParts(new Date(start.getTime() + 7 * DAY)) };
}
