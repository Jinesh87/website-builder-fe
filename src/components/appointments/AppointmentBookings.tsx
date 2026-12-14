import { useCallback, useEffect, useState } from "react";
import { Button, Chip } from "@heroui/react";
import { Mail, Phone, Search } from "lucide-react";
import { appointmentBookingsApi, type AppointmentBooking, type BookingFilter, type BookingList, type BookingStatus } from "../../api/appointment-bookings.ts";
import { errorMessage } from "../../api/http.ts";
import FormAlert from "../ui/FormAlert.tsx";
import { formatDay, formatTime } from "./appointment-dates.ts";

const FILTERS: { id: BookingFilter; label: string; count?: BookingStatus }[] = [
  { id: "upcoming", label: "Upcoming" },
  { id: "pending", label: "Pending", count: "pending" },
  { id: "confirmed", label: "Confirmed", count: "confirmed" },
  { id: "completed", label: "Completed", count: "completed" },
  { id: "cancelled", label: "Cancelled", count: "cancelled" },
  { id: "", label: "All" },
];

const CHIP: Record<BookingStatus, "warning" | "success" | "default" | "danger"> = {
  pending: "warning",
  confirmed: "success",
  completed: "default",
  cancelled: "danger",
};

/** Website → Appointments → Bookings: every booking with its status; approve, complete or cancel it. */
export default function AppointmentBookings({ websiteId }: { websiteId: string }) {
  const api = appointmentBookingsApi(websiteId);
  const [filter, setFilter] = useState<BookingFilter>("upcoming");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<BookingList | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setError(null);
    appointmentBookingsApi(websiteId)
      .list({ status: filter, q: query, page })
      .then(setData, (err: unknown) => setError(errorMessage(err)));
  }, [websiteId, filter, query, page]);

  useEffect(load, [load]);

  async function change(booking: AppointmentBooking, status: "confirmed" | "completed" | "cancelled") {
    let reason: string | undefined;
    if (status === "cancelled") {
      const answer = window.prompt(`Cancel ${booking.fullName}'s appointment on ${formatDay(booking.date)}? They will get an email.\n\nReason (optional):`, "");
      if (answer === null) return;
      reason = answer;
    }
    setBusyId(booking.id);
    setError(null);
    try {
      await api.setStatus(booking.id, status, reason);
      load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  const started = (booking: AppointmentBooking) => Date.parse(booking.startsAt) <= Date.now();
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <section className="rounded-xl border border-line bg-surface p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-ink">Bookings</h2>
          <p className="mt-1 text-sm text-ink-body">Approve new requests, mark visits as completed, or cancel. The visitor gets an email each time.</p>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); setPage(1); setQuery(search); }} className="flex items-center gap-2 rounded-lg border border-line px-2">
          <Search className="size-4 text-ink-muted" aria-hidden />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name, email or phone" aria-label="Search bookings" className="h-9 w-52 bg-transparent text-sm text-ink outline-none" />
        </form>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <button key={item.label} type="button" onClick={() => { setFilter(item.id); setPage(1); }}
            className={`rounded-full border px-3 py-1 text-sm ${filter === item.id ? "border-brand bg-brand/10 font-medium text-brand" : "border-line text-ink-body hover:bg-canvas"}`}>
            {item.label}
            {item.count && data ? <span className="ml-1 text-xs text-ink-muted">{data.counts[item.count]}</span> : null}
          </button>
        ))}
      </div>

      {error && <div className="mt-4"><FormAlert status="danger">{error}</FormAlert></div>}
      {!data ? (
        <p className="mt-5 text-sm text-ink-muted">Loading bookings…</p>
      ) : data.items.length === 0 ? (
        <p className="mt-5 text-sm text-ink-body">No bookings here yet.</p>
      ) : (
        <ul className="mt-5 divide-y divide-line rounded-lg border border-line">
          {data.items.map((booking) => (
            <li key={booking.id} className="flex flex-wrap items-start gap-4 p-4">
              <div className="w-44 shrink-0">
                <p className="text-sm font-semibold text-ink">{formatDay(booking.date)}</p>
                <p className="text-sm text-ink-body">{formatTime(booking.startTime)} – {formatTime(booking.endTime)}</p>
              </div>
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-medium text-ink">{booking.fullName}</p>
                <p className="flex flex-wrap gap-x-4 text-ink-muted">
                  <a href={`mailto:${booking.email}`} className="inline-flex items-center gap-1 hover:text-brand"><Mail className="size-3.5" aria-hidden />{booking.email}</a>
                  {booking.phone && <a href={`tel:${booking.phone}`} className="inline-flex items-center gap-1 hover:text-brand"><Phone className="size-3.5" aria-hidden />{booking.phone}</a>}
                  {booking.phone && booking.whatsappUpdates && <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[11px] font-medium text-emerald-700">WhatsApp updates</span>}
                </p>
                {booking.note && <p className="mt-1 text-ink-body">“{booking.note}”</p>}
                {booking.status === "cancelled" && (
                  <p className="mt-1 text-xs text-ink-muted">
                    Cancelled by {booking.cancelledBy === "customer" ? "the visitor" : "you"}{booking.cancelReason ? `: ${booking.cancelReason}` : ""}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Chip color={CHIP[booking.status]} size="sm">{booking.status[0].toUpperCase() + booking.status.slice(1)}</Chip>
                {booking.status === "pending" && <Button size="sm" isDisabled={busyId === booking.id} onPress={() => void change(booking, "confirmed")}>Approve</Button>}
                {booking.status === "confirmed" && started(booking) && (
                  <Button size="sm" variant="secondary" isDisabled={busyId === booking.id} onPress={() => void change(booking, "completed")}>Mark completed</Button>
                )}
                {(booking.status === "pending" || booking.status === "confirmed") && (
                  <Button size="sm" variant="danger-soft" isDisabled={busyId === booking.id} onPress={() => void change(booking, "cancelled")}>Cancel</Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {data && pages > 1 && (
        <div className="mt-4 flex items-center justify-end gap-2 text-sm text-ink-body">
          <Button size="sm" variant="ghost" isDisabled={page <= 1} onPress={() => setPage(page - 1)}>Previous</Button>
          <span>Page {page} of {pages}</span>
          <Button size="sm" variant="ghost" isDisabled={page >= pages} onPress={() => setPage(page + 1)}>Next</Button>
        </div>
      )}
    </section>
  );
}
