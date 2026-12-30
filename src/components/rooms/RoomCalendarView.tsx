import { useCallback, useEffect, useState } from "react";
import { Button, Spinner } from "@heroui/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import type { CalendarNight, RoomBlock, RoomCalendar, RoomsApi, RoomType } from "../../api/rooms.ts";
import FormAlert from "../ui/FormAlert.tsx";
import RoomBlockDialog from "./RoomBlockDialog.tsx";
import RoomNightDialog from "./RoomNightDialog.tsx";

const pad = (value: number) => String(value).padStart(2, "0");
const isoDay = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const today = () => isoDay(new Date());
const monthStart = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1);
const daysIn = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
const asDate = (value: string) => new Date(`${value}T00:00:00`);
const short = (value: string) => asDate(value).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

/** Green when plenty is free, amber when few are left, red when full. */
function tone(night: CalendarNight, total: number): string {
  if (night.free === 0) return "bg-rose-100 text-rose-800";
  if (night.free <= Math.max(1, Math.floor(total / 4))) return "bg-amber-100 text-amber-800";
  return "bg-emerald-50 text-emerald-800";
}

function nightTitle(name: string, night: CalendarNight, total: number): string {
  const parts = [`${name}: ${night.free} of ${total} free`];
  if (night.booked) parts.push(`${night.booked} booked`);
  if (night.held) parts.push(`${night.held} on hold while a guest pays`);
  if (night.blocked) parts.push(`${night.blocked} blocked`);
  return parts.join(", ");
}

/** Month view of every room type: free rooms per night, with booked, held and blocked rooms one click away. */
export default function RoomCalendarView({ api, rooms }: { api: RoomsApi; rooms: RoomType[] }) {
  const [month, setMonth] = useState(() => monthStart(new Date()));
  const [calendar, setCalendar] = useState<RoomCalendar | null>(null);
  const [blocks, setBlocks] = useState<RoomBlock[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [opened, setOpened] = useState<{ date: string; roomTypeId: string; roomName: string } | null>(null);
  const [blocking, setBlocking] = useState<{ roomTypeId?: string; from: string } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(() => {
    setError(null);
    Promise.all([api.calendar(isoDay(month), daysIn(month)), api.blocks()])
      .then(([nextCalendar, nextBlocks]) => {
        setCalendar(nextCalendar);
        setBlocks(nextBlocks);
      })
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [api, month]);
  useEffect(load, [load]);

  const shift = (months: number) => setMonth((current) => new Date(current.getFullYear(), current.getMonth() + months, 1));
  const now = today();

  async function unblock(blockId: string) {
    setBusy(blockId);
    try {
      await api.unblock(blockId);
      setNotice("Block removed. Those rooms can be booked again.");
      load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  if (rooms.length === 0) {
    return <p className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-ink-body">Add your room types first, then their nights show here.</p>;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button isIconOnly size="sm" variant="secondary" aria-label="Previous month" onPress={() => shift(-1)}>
            <ChevronLeft className="size-4" />
          </Button>
          <h3 className="min-w-36 text-center text-base font-semibold text-ink">{month.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</h3>
          <Button isIconOnly size="sm" variant="secondary" aria-label="Next month" onPress={() => shift(1)}>
            <ChevronRight className="size-4" />
          </Button>
          <Button size="sm" variant="secondary" onPress={() => setMonth(monthStart(new Date()))}>
            This month
          </Button>
        </div>
        <Button size="sm" onPress={() => setBlocking({ from: now })}>
          Block rooms
        </Button>
      </div>

      {notice && <FormAlert status="success">{notice}</FormAlert>}
      {error && <FormAlert status="danger">{error}</FormAlert>}

      {!calendar ? (
        !error && <Spinner />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-surface">
          <table className="border-collapse text-xs">
            <thead>
              <tr>
                <th className="sticky left-0 z-10 min-w-36 border-b border-r border-line bg-surface px-3 py-2 text-left font-medium text-ink-muted">Room type</th>
                {calendar.days.map((value) => {
                  const date = asDate(value);
                  const weekend = date.getDay() === 0 || date.getDay() === 6;
                  return (
                    <th key={value} className={`min-w-11 border-b border-line px-1 py-1.5 text-center font-medium ${value === now ? "text-ed-accent" : weekend ? "text-ink" : "text-ink-muted"}`}>
                      <div className="text-[10px] uppercase">{date.toLocaleDateString("en-IN", { weekday: "short" }).slice(0, 2)}</div>
                      <div className={`text-sm ${value === now ? "font-bold" : ""}`}>{date.getDate()}</div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {calendar.types.map((type) => (
                <tr key={type.id}>
                  <th className="sticky left-0 z-10 border-r border-t border-line bg-surface px-3 py-2 text-left font-medium text-ink">
                    {type.name}
                    <div className="text-[11px] font-normal text-ink-muted">
                      {type.roomCount} rooms{!type.active && " · hidden"}
                    </div>
                  </th>
                  {type.nights.map((night, index) => {
                    const date = calendar.days[index]!;
                    const past = date < now;
                    return (
                      <td key={date} className="border-t border-line p-0.5">
                        <button
                          type="button"
                          title={nightTitle(type.name, night, type.roomCount)}
                          onClick={() => setOpened({ date, roomTypeId: type.id, roomName: type.name })}
                          className={`relative flex h-10 w-full flex-col items-center justify-center rounded-md font-semibold transition hover:ring-2 hover:ring-ed-accent/40 ${tone(night, type.roomCount)} ${past ? "opacity-45" : ""}`}
                        >
                          <span className="text-sm leading-none">{night.free}</span>
                          <span className="text-[10px] font-normal leading-none opacity-75">/{type.roomCount}</span>
                          {night.blocked > 0 && <span className="absolute right-1 top-1 size-1.5 rounded-full bg-zinc-600" aria-hidden />}
                          {night.held > 0 && <span className="absolute left-1 top-1 size-1.5 rounded-full bg-amber-500" aria-hidden />}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
        <span>Each box: free rooms / total rooms that night. Click one to see who is in.</span>
        <span className="flex items-center gap-1">
          <span className="size-3 rounded bg-emerald-50 ring-1 ring-emerald-200" /> Free
        </span>
        <span className="flex items-center gap-1">
          <span className="size-3 rounded bg-amber-100" /> Few left
        </span>
        <span className="flex items-center gap-1">
          <span className="size-3 rounded bg-rose-100" /> Full
        </span>
        <span className="flex items-center gap-1">
          <span className="size-1.5 rounded-full bg-amber-500" /> Guest paying now
        </span>
        <span className="flex items-center gap-1">
          <span className="size-1.5 rounded-full bg-zinc-600" /> Blocked
        </span>
      </div>

      <section className="space-y-2">
        <h4 className="text-sm font-semibold text-ink">Blocked rooms</h4>
        {blocks.length === 0 ? (
          <p className="text-sm text-ink-muted">No rooms are blocked. Use "Block rooms" for maintenance, painting or staff use.</p>
        ) : (
          <ul className="divide-y divide-line rounded-xl border border-line bg-surface text-sm">
            {blocks.map((block) => (
              <li key={block.id} className="flex flex-wrap items-center justify-between gap-3 px-3 py-2">
                <span>
                  <span className="font-medium">
                    {block.numbers.length ? `Room ${block.numbers.join(", ")}` : `${block.rooms} ×`} · {block.roomName}
                  </span>{" "}
                  · {short(block.from)}
                  {block.to !== block.from && ` → ${short(block.to)}`}
                  {block.reason && <span className="text-ink-muted"> · {block.reason}</span>}
                </span>
                <Button size="sm" variant="secondary" onPress={() => unblock(block.id)} isPending={busy === block.id} isDisabled={busy !== null}>
                  Remove
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {opened && (
        <RoomNightDialog
          api={api}
          date={opened.date}
          roomTypeId={opened.roomTypeId}
          roomName={opened.roomName}
          onUnblocked={load}
          onClose={() => setOpened(null)}
        />
      )}
      {blocking && (
        <RoomBlockDialog
          api={api}
          rooms={rooms}
          initial={blocking}
          onClose={() => setBlocking(null)}
          onSaved={(block) => {
            setBlocking(null);
            setNotice(`${block.rooms} ${block.roomName} room${block.rooms === 1 ? "" : "s"} blocked.`);
            load();
          }}
        />
      )}
    </div>
  );
}
