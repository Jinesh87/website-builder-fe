import { useCallback, useEffect, useState } from "react";
import { Button, Spinner } from "@heroui/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import type { RoomBooking, RoomsApi } from "../../api/rooms.ts";
import type { RoomChart } from "../../api/rooms-pricing.ts";
import FormAlert from "../ui/FormAlert.tsx";
import RoomBookingDialog from "./RoomBookingDialog.tsx";

const DAYS = 14;
const pad = (value: number) => String(value).padStart(2, "0");
const isoDay = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const asDate = (value: string) => new Date(`${value}T00:00:00`);
const addDays = (value: string, days: number) => {
  const date = asDate(value);
  date.setDate(date.getDate() + days);
  return isoDay(date);
};
const short = (value: string) => asDate(value).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

const BAR_TONE: Record<string, string> = {
  CONFIRMED: "bg-sky-100 text-sky-900 ring-sky-300",
  CHECKED_IN: "bg-emerald-100 text-emerald-900 ring-emerald-300",
  CHECKED_OUT: "bg-zinc-100 text-zinc-600 ring-zinc-300",
};

/** Columns a stay covers in the window (1-based grid lines), or null when it is outside. */
function span(days: string[], from: string, toExclusive: string): { start: number; end: number; clippedStart: boolean } | null {
  const first = days[0]!;
  const after = addDays(days[days.length - 1]!, 1);
  if (toExclusive <= first || from >= after) return null;
  const start = from < first ? 0 : days.indexOf(from);
  const end = toExclusive >= after ? days.length : days.indexOf(toExclusive);
  return { start: start + 2, end: end + 2, clippedStart: from < first };
}

/** Every room by number down the side, two weeks across: who is in which room, and rooms still to give out. */
export default function RoomChartView({ api }: { api: RoomsApi }) {
  const [from, setFrom] = useState(() => isoDay(new Date()));
  const [chart, setChart] = useState<RoomChart | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [opened, setOpened] = useState<RoomBooking | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(() => {
    setError(null);
    api
      .roomChart(from, DAYS)
      .then(setChart)
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [api, from]);
  useEffect(load, [load]);

  async function open(bookingId: string) {
    setBusy(bookingId);
    try {
      setOpened(await api.booking(bookingId));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  async function giveRooms(bookingId: string) {
    setBusy(bookingId);
    setError(null);
    try {
      const booking = await api.autoRooms(bookingId);
      if (booking.roomsToAssign > 0) setError(`${booking.reference}: no free room for ${booking.roomsToAssign} of its rooms. Open it to pick rooms.`);
      load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  const today = isoDay(new Date());
  const columns = `minmax(96px, 120px) repeat(${DAYS}, minmax(44px, 1fr))`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button isIconOnly size="sm" variant="secondary" aria-label="Previous week" onPress={() => setFrom(addDays(from, -7))}>
          <ChevronLeft className="size-4" />
        </Button>
        <h3 className="min-w-44 text-center text-base font-semibold text-ink">
          {short(from)} – {short(addDays(from, DAYS - 1))}
        </h3>
        <Button isIconOnly size="sm" variant="secondary" aria-label="Next week" onPress={() => setFrom(addDays(from, 7))}>
          <ChevronRight className="size-4" />
        </Button>
        <Button size="sm" variant="secondary" onPress={() => setFrom(today)}>
          Today
        </Button>
      </div>

      {error && <FormAlert status="danger">{error}</FormAlert>}

      {chart && chart.unassigned.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm">
          <p className="font-medium text-amber-900">Bookings without room numbers</p>
          <ul className="mt-1 divide-y divide-amber-200">
            {chart.unassigned.map((item) => (
              <li key={item.bookingId} className="flex flex-wrap items-center justify-between gap-2 py-1.5">
                <button type="button" className="text-left underline" onClick={() => open(item.bookingId)}>
                  {item.reference} · {item.guestName} · {short(item.checkIn)} → {short(item.checkOut)} · {item.missing} {item.missing === 1 ? "room" : "rooms"}
                </button>
                <Button size="sm" variant="secondary" onPress={() => giveRooms(item.bookingId)} isPending={busy === item.bookingId} isDisabled={busy !== null}>
                  Give free rooms
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {!chart ? (
        !error && <Spinner />
      ) : chart.types.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-ink-body">Add your room types and their room numbers first.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-surface">
          <div className="min-w-[760px] text-xs">
            <div className="grid border-b border-line" style={{ gridTemplateColumns: columns }}>
              <div className="sticky left-0 z-10 bg-surface px-3 py-2 font-medium text-ink-muted">Room</div>
              {chart.days.map((value) => {
                const date = asDate(value);
                return (
                  <div key={value} className={`px-1 py-1.5 text-center ${value === today ? "font-bold text-ed-accent" : "text-ink-muted"}`}>
                    <div className="text-[10px] uppercase">{date.toLocaleDateString("en-IN", { weekday: "short" }).slice(0, 2)}</div>
                    <div className="text-sm">{date.getDate()}</div>
                  </div>
                );
              })}
            </div>
            {chart.types.map((type) => (
              <div key={type.id}>
                <div className="sticky left-0 border-b border-line bg-gray-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                  {type.name}
                  {!type.active && " · hidden"}
                </div>
                {type.rooms.map((room) => (
                  <div key={room.id} className="grid h-10 items-center border-b border-line last:border-0" style={{ gridTemplateColumns: columns }}>
                    <div className="sticky left-0 z-10 row-start-1 bg-surface px-3 text-sm font-semibold text-ink" style={{ gridColumn: 1 }}>
                      {room.number}
                    </div>
                    {chart.days.map((value, index) => (
                      <div key={value} className={`row-start-1 h-full border-l border-line/60 ${value === today ? "bg-ed-accent/5" : ""}`} style={{ gridColumn: index + 2 }} />
                    ))}
                    {chart.blocks
                      .filter((block) => block.roomId === room.id)
                      .map((block) => {
                        const place = span(chart.days, block.from, addDays(block.to, 1));
                        if (!place) return null;
                        return (
                          <div
                            key={block.blockId}
                            className="row-start-1 mx-0.5 truncate rounded-md bg-[repeating-linear-gradient(45deg,#e4e4e7,#e4e4e7_6px,#f4f4f5_6px,#f4f4f5_12px)] px-2 py-1 text-zinc-700"
                            style={{ gridColumn: `${place.start} / ${place.end}` }}
                            title={`Blocked${block.reason ? `: ${block.reason}` : ""}`}
                          >
                            Blocked{block.reason ? ` · ${block.reason}` : ""}
                          </div>
                        );
                      })}
                    {chart.stays
                      .filter((stay) => stay.roomId === room.id)
                      .map((stay) => {
                        const place = span(chart.days, stay.checkIn, stay.checkOut);
                        if (!place) return null;
                        return (
                          <button
                            key={stay.bookingId}
                            type="button"
                            onClick={() => open(stay.bookingId)}
                            disabled={busy !== null}
                            className={`row-start-1 mx-0.5 truncate rounded-md px-2 py-1 text-left font-medium ring-1 transition hover:brightness-95 ${BAR_TONE[stay.status] ?? BAR_TONE.CONFIRMED}`}
                            style={{ gridColumn: `${place.start} / ${place.end}` }}
                            title={`${stay.guestName} · ${stay.reference} · ${short(stay.checkIn)} → ${short(stay.checkOut)}`}
                          >
                            {place.clippedStart && "← "}
                            {stay.guestName}
                          </button>
                        );
                      })}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
        <span className="flex items-center gap-1">
          <span className="size-3 rounded bg-sky-100 ring-1 ring-sky-300" /> Booked
        </span>
        <span className="flex items-center gap-1">
          <span className="size-3 rounded bg-emerald-100 ring-1 ring-emerald-300" /> Guest in
        </span>
        <span className="flex items-center gap-1">
          <span className="size-3 rounded bg-zinc-100 ring-1 ring-zinc-300" /> Checked out
        </span>
        <span className="flex items-center gap-1">
          <span className="size-3 rounded bg-zinc-200" /> Blocked
        </span>
        <span>Click a booking to open it or change its rooms.</span>
      </div>

      {opened && (
        <RoomBookingDialog
          api={api}
          booking={opened}
          onChanged={(booking) => {
            setOpened(booking);
            load();
          }}
          onClose={() => setOpened(null)}
        />
      )}
    </div>
  );
}
