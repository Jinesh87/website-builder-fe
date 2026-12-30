import { useCallback, useEffect, useState } from "react";
import { Button, Spinner } from "@heroui/react";
import { Search } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import {
  isStaying,
  rupees,
  STATUS_LABEL,
  type BookingFilter,
  type BookingPage,
  type RoomBooking,
  type RoomBookingStatus,
  type RoomsApi,
  type RoomType,
  type TodayCounts,
  type TodayView,
} from "../../api/rooms.ts";
import FormAlert from "../ui/FormAlert.tsx";
import SelectInput from "../ui/SelectInput.tsx";
import RoomBookingDialog from "./RoomBookingDialog.tsx";
import RoomBookingFilters from "./RoomBookingFilters.tsx";
import RoomDeskBookingDialog from "./RoomDeskBookingDialog.tsx";

type StatusFilter = RoomBookingStatus | "ACTIVE" | "BALANCE_DUE" | "REFUND_PENDING";

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "ACTIVE", label: "All bookings" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "CHECKED_IN", label: "Checked in" },
  { value: "CHECKED_OUT", label: "Checked out" },
  { value: "BALANCE_DUE", label: "Balance due" },
  { value: "REFUND_PENDING", label: "Refund pending" },
  { value: "PAYMENT_PENDING", label: "Paying now" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "EXPIRED", label: "Not paid" },
];

const STATUS_TONE: Record<RoomBookingStatus, string> = {
  CONFIRMED: "bg-emerald-100 text-emerald-800",
  CHECKED_IN: "bg-sky-100 text-sky-800",
  CHECKED_OUT: "bg-zinc-100 text-zinc-700",
  PAYMENT_PENDING: "bg-amber-100 text-amber-800",
  CANCELLED: "bg-rose-100 text-rose-800",
  EXPIRED: "bg-zinc-100 text-zinc-600",
};

const shortDay = (value: string) => new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const inputClass = "h-9 rounded-lg border border-line bg-surface px-3 text-sm text-ink";

/** Room bookings: search by booking ID, name or phone, filter by status and stay dates, open one to see or cancel it. */
export default function RoomBookingsList({ api, rooms }: { api: RoomsApi; rooms: RoomType[] }) {
  const [filter, setFilter] = useState<BookingFilter>({ status: "ACTIVE", page: 1 });
  const [search, setSearch] = useState("");
  const [page, setPage] = useState<BookingPage | null>(null);
  const [open, setOpen] = useState<RoomBooking | null>(null);
  const [creating, setCreating] = useState(false);
  const [today, setToday] = useState<TodayCounts | null>(null);

  const loadToday = useCallback(() => {
    api
      .today()
      .then(setToday)
      .catch(() => setToday(null));
  }, [api]);
  useEffect(loadToday, [loadToday]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setError(null);
    api
      .bookings(filter)
      .then(setPage)
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [api, filter]);
  useEffect(load, [load]);

  // Search as the user types, a moment after they stop.
  useEffect(() => {
    const timer = setTimeout(() => setFilter((current) => (current.search === search.trim() ? current : { ...current, search: search.trim(), page: 1 })), 350);
    return () => clearTimeout(timer);
  }, [search]);

  const update = (patch: BookingFilter) => setFilter((current) => ({ ...current, ...patch, page: patch.page ?? 1 }));
  const totalPages = page ? Math.max(1, Math.ceil(page.total / page.pageSize)) : 1;

  function changed(booking: RoomBooking) {
    setOpen(booking);
    loadToday();
    setPage((current) => current && { ...current, bookings: current.bookings.map((item) => (item.id === booking.id ? booking : item)) });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Today">
          {(
            [
              ["ARRIVALS", "Arriving today", today?.arrivals],
              ["DEPARTURES", "Leaving today", today?.departures],
              ["IN_HOUSE", "Staying now", today?.inHouse],
            ] as [TodayView, string, number | undefined][]
          ).map(([view, label, count]) => (
            <button
              key={view}
              type="button"
              aria-pressed={filter.today === view}
              onClick={() => setFilter((current) => ({ ...current, today: current.today === view ? undefined : view, page: 1 }))}
              className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${filter.today === view ? "border-ink bg-ink text-white" : "border-line bg-surface text-ink hover:border-ink/40"}`}
            >
              {label} <span className="ml-1 font-semibold">{count ?? "–"}</span>
            </button>
          ))}
        </div>
        <Button size="sm" onPress={() => setCreating(true)}>
          New booking
        </Button>
      </div>
      {filter.today && <p className="text-sm text-ink-muted">Showing today's list. Click the button again to see all bookings.</p>}
      <div className={`flex flex-wrap items-end gap-3 ${filter.today ? "hidden" : ""}`}>
        <label className="relative min-w-56 flex-1">
          <span className="sr-only">Search bookings</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Booking ID, name, phone or email" className={`${inputClass} w-full pl-9`} />
        </label>
        <SelectInput ariaLabel="Status" value={filter.status ?? "ACTIVE"} onChange={(status) => update({ status })} options={STATUS_OPTIONS} className="min-w-40" />
        <RoomBookingFilters rooms={rooms} filter={filter} onChange={update} />
        <label className="flex flex-col gap-1 text-xs text-ink-muted">
          Stay from
          <input type="date" value={filter.from ?? ""} onChange={(event) => update({ from: event.target.value || undefined })} className={inputClass} />
        </label>
        <label className="flex flex-col gap-1 text-xs text-ink-muted">
          to
          <input type="date" value={filter.to ?? ""} onChange={(event) => update({ to: event.target.value || undefined })} className={inputClass} />
        </label>
      </div>
      {error && <FormAlert status="danger">{error}</FormAlert>}

      {!page ? (
        !error && <Spinner />
      ) : page.bookings.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-ink-body">No bookings found.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-surface">
          <table className="w-full text-sm">
            <thead className="border-b border-line text-left text-xs uppercase text-ink-muted">
              <tr>
                <th className="px-3 py-2 font-medium">Booking</th>
                <th className="px-3 py-2 font-medium">Guest</th>
                <th className="px-3 py-2 font-medium">Stay</th>
                <th className="px-3 py-2 font-medium">Rooms</th>
                <th className="px-3 py-2 text-right font-medium">Total</th>
                <th className="px-3 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {page.bookings.map((booking) => (
                <tr key={booking.id} onClick={() => setOpen(booking)} className="cursor-pointer border-b border-line last:border-0 hover:bg-surface-muted">
                  <td className="px-3 py-2 font-mono text-xs">
                    <button type="button" className="underline-offset-2 hover:underline" onClick={() => setOpen(booking)}>
                      {booking.reference}
                    </button>
                  </td>
                  <td className="px-3 py-2">
                    <div className="text-ink">{booking.guestName}</div>
                    <div className="text-xs text-ink-muted">{booking.guestPhone}</div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2">
                    {shortDay(booking.checkIn)} → {shortDay(booking.checkOut)}
                    <div className="text-xs text-ink-muted">{booking.nights} {booking.nights === 1 ? "night" : "nights"}</div>
                  </td>
                  <td className="px-3 py-2 text-ink-body">{booking.lines.map((line) => `${line.rooms} × ${line.roomName}`).join(", ")}</td>
                  <td className="px-3 py-2 text-right">
                    <div className="font-medium">{rupees(booking.totalPaise)}</div>
                    {isStaying(booking.status) && booking.balancePaise > 0 && <div className="text-xs font-medium text-amber-700">{rupees(booking.balancePaise)} due</div>}
                  </td>
                  <td className="px-3 py-2">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_TONE[booking.status]}`}>{STATUS_LABEL[booking.status]}</span>
                    {booking.refundState === "PENDING" && <span className="ml-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">Refund pending</span>}
                    {booking.source === "DESK" && <div className="mt-0.5 text-xs text-ink-muted">Desk</div>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {page && totalPages > 1 && (
        <div className="flex items-center justify-end gap-2 text-sm">
          <button type="button" className={`${inputClass} disabled:opacity-40`} disabled={page.page <= 1} onClick={() => update({ page: page.page - 1 })}>
            Previous
          </button>
          <span className="text-ink-muted">
            Page {page.page} of {totalPages}
          </span>
          <button type="button" className={`${inputClass} disabled:opacity-40`} disabled={page.page >= totalPages} onClick={() => update({ page: page.page + 1 })}>
            Next
          </button>
        </div>
      )}

      {open && <RoomBookingDialog api={api} booking={open} onChanged={changed} onClose={() => setOpen(null)} />}
      {creating && (
        <RoomDeskBookingDialog
          api={api}
          onClose={() => setCreating(false)}
          onCreated={(booking) => {
            setCreating(false);
            setOpen(booking);
            loadToday();
            load();
          }}
        />
      )}
    </div>
  );
}
