import { rupees, type RoomBooking } from "../../api/rooms.ts";
import { EXTRA_UNIT_LABEL } from "../../api/rooms-pricing.ts";

const nights = (n: number) => `${n} ${n === 1 ? "night" : "nights"}`;

/** "2 nights × ₹3,000 + 1 night × ₹2,500" when the price changes during the stay, else "₹2,500 / night". */
export function nightRatesText(line: RoomBooking["lines"][number]): string {
  const runs = line.nightRates.filter((run) => run.nights > 0);
  if (runs.length <= 1) return `${rupees(runs[0]?.ratePaise ?? line.ratePaise)} / night`;
  return runs.map((run) => `${nights(run.nights)} × ${rupees(run.ratePaise)}`).join(" + ");
}

/** What the booking costs: each room line, extras, the offer, tax and the total. */
export default function RoomBookingCharges({ booking }: { booking: RoomBooking }) {
  return (
    <div className="rounded-lg border border-line">
      {booking.lines.map((line) => (
        <div key={`${line.roomTypeId}-${line.occupancy}`} className="flex justify-between gap-3 border-b border-line px-3 py-2 text-sm">
          <span>
            {line.rooms} × {line.roomName} ({line.occupancy === "SINGLE" ? "single" : "double"}) · {nightRatesText(line)}
          </span>
          <span className="font-medium">{rupees(line.amountPaise)}</span>
        </div>
      ))}
      {booking.extras.map((extra) => (
        <div key={`${extra.extraId ?? extra.name}`} className="flex justify-between gap-3 border-b border-line px-3 py-2 text-sm">
          <span>
            {extra.name} · {rupees(extra.pricePaise)} {EXTRA_UNIT_LABEL[extra.per] ?? ""}
            {extra.units > 1 && ` × ${extra.units}`}
          </span>
          <span className="font-medium">{rupees(extra.amountPaise)}</span>
        </div>
      ))}
      {booking.discountPaise > 0 && (
        <div className="flex justify-between gap-3 border-b border-line px-3 py-2 text-sm text-success">
          <span>
            Offer{booking.promotionName ? `: ${booking.promotionName}` : ""}
            {booking.promotionCode && ` (code ${booking.promotionCode})`}
          </span>
          <span className="font-medium">− {rupees(booking.discountPaise)}</span>
        </div>
      )}
      <div className="flex justify-between px-3 py-1.5 text-sm text-ink-muted">
        <span>Tax {booking.taxBps / 100}%</span>
        <span>{rupees(booking.taxPaise)}</span>
      </div>
      <div className="flex justify-between border-t border-line px-3 py-2 text-sm font-semibold">
        <span>Total</span>
        <span>{rupees(booking.totalPaise)}</span>
      </div>
    </div>
  );
}
