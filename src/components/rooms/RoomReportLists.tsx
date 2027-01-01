import type { RoomReport } from "../../api/room-reports.ts";
import { rupees } from "../../api/rooms.ts";

const day = (value: string) => new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

const HEAD = "px-2 py-2 text-right font-medium";
const CELL = "px-2 py-2 text-right tabular-nums";

/** Each room type: bookings made, room-nights and money, and how full it was. */
export function RoomTypeTable({ rows }: { rows: RoomReport["byType"] }) {
  if (!rows.length) return <p className="py-6 text-center text-sm text-ink-muted">No room types yet.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line text-left text-xs text-ink-muted">
            <th className="py-2 pr-3 font-medium">Room type</th>
            {["Bookings", "Room-nights", "Room amount", "Occupancy"].map((head) => (
              <th key={head} className={HEAD}>
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row) => (
            <tr key={row.roomTypeId}>
              <td className="py-2 pr-3 text-ink">{row.name}</td>
              <td className={`${CELL} text-ink`}>{row.bookings}</td>
              <td className={`${CELL} text-ink-body`}>{row.roomNights}</td>
              <td className={`${CELL} text-ink-body`}>{rupees(row.amountPaise)}</td>
              <td className={`${CELL} text-ink-body`} title={`${row.stayed} of ${row.open} room-nights`}>
                {row.occupancyPct}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type Row = { id: string; reference: string; guestName: string; cells: string[]; strong: string };

/** A short list of bookings; each opens the booking. */
function BookingRows({ heads, rows, empty, onOpen }: { heads: string[]; rows: Row[]; empty: string; onOpen: (id: string) => void }) {
  if (!rows.length) return <p className="py-6 text-center text-sm text-ink-muted">{empty}</p>;
  return (
    <div className="max-h-80 overflow-auto">
      <table className="w-full text-sm">
        <thead className="sticky top-0 bg-surface">
          <tr className="border-b border-line text-left text-xs text-ink-muted">
            <th className="py-2 pr-3 font-medium">Booking</th>
            {heads.map((head) => (
              <th key={head} className={HEAD}>
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row) => (
            <tr key={row.id}>
              <td className="py-2 pr-3">
                <button type="button" className="text-left text-ink underline-offset-2 hover:underline" onClick={() => onOpen(row.id)}>
                  <span className="font-medium">{row.reference}</span> <span className="text-ink-muted">· {row.guestName}</span>
                </button>
              </td>
              {row.cells.map((cell, index) => (
                <td key={index} className={`${CELL} text-ink-body`}>
                  {cell}
                </td>
              ))}
              <td className={`${CELL} font-medium text-ink`}>{row.strong}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PendingList({ rows, onOpen }: { rows: RoomReport["pending"]; onOpen: (id: string) => void }) {
  return (
    <BookingRows
      heads={["Check-in", "Total", "Due"]}
      empty="Nothing is due."
      onOpen={onOpen}
      rows={rows.map((row) => ({ id: row.id, reference: row.reference, guestName: row.guestName, cells: [day(row.checkIn), rupees(row.totalPaise)], strong: rupees(row.balancePaise) }))}
    />
  );
}

export function CancelledList({ rows, onOpen }: { rows: RoomReport["cancelledList"]; onOpen: (id: string) => void }) {
  return (
    <BookingRows
      heads={["Cancelled on", "Total", "Refunded"]}
      empty="No bookings were cancelled in these days."
      onOpen={onOpen}
      rows={rows.map((row) => ({ id: row.id, reference: row.reference, guestName: row.guestName, cells: [day(row.cancelledOn), rupees(row.totalPaise)], strong: rupees(row.refundedPaise) }))}
    />
  );
}
