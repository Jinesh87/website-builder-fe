import { useMemo, useState } from "react";
import { Spinner } from "@heroui/react";
import { errorMessage } from "../../api/http.ts";
import { rupees, type DeskGuest, type LineInput, type RoomBooking, type RoomsApi, type StayInput } from "../../api/rooms.ts";
import CommonModal from "../ui/AppModal.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import { GuestFields, RoomLinesPicker, StayFields } from "./RoomDeskParts.tsx";
import { PriceChoiceFields, QuoteSummary, useDeskQuote } from "./RoomDeskPricing.tsx";
import { useDeskAvailability } from "./useDeskAvailability.ts";

/** Change a booking: guest details always, dates and rooms before the guest checks out (priced again). */
export default function RoomBookingEditDialog({ api, booking, onSaved, onClose }: { api: RoomsApi; booking: RoomBooking; onSaved: (booking: RoomBooking) => void; onClose: () => void }) {
  const canChangeStay = booking.status === "CONFIRMED" || booking.status === "CHECKED_IN";
  const [guest, setGuest] = useState<DeskGuest>({
    name: booking.guestName,
    phone: booking.guestPhone,
    email: booking.guestEmail,
    address: booking.guestAddress ?? "",
    requests: booking.requests ?? "",
  });
  const [changeStay, setChangeStay] = useState(false);
  const [stay, setStay] = useState<StayInput>({ checkIn: booking.checkIn, checkOut: booking.checkOut, adults: booking.adults, children: booking.children });
  const initialLines = useMemo(() => booking.lines.map((line) => ({ roomTypeId: line.roomTypeId, occupancy: line.occupancy, rooms: line.rooms })), [booking.lines]);
  const [lines, setLines] = useState<LineInput[]>(initialLines);
  const [notify, setNotify] = useState(false);
  // Extras and the offer code stay as booked unless changed here.
  const [extraIds, setExtraIds] = useState<string[]>(() => booking.extras.map((extra) => extra.extraId).filter((id): id is string => Boolean(id)));
  const [code, setCode] = useState(booking.promotionCode ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { availability, error: availabilityError, loading } = useDeskAvailability(api, stay, booking.id, changeStay);
  const { quote, error: quoteError } = useDeskQuote(api, stay, lines, extraIds, code, booking.id, changeStay);
  const price = { totalPaise: quote?.totalPaise ?? booking.totalPaise };
  const keeps = booking.netPaidPaise;

  async function save() {
    setError(null);
    if (guest.name.trim().length < 2) return setError("Enter the guest's name.");
    if (!/^\+?[0-9][0-9 -]{6,18}$/.test(guest.phone.trim())) return setError("Enter a valid mobile number.");
    if (booking.source === "WEBSITE" && !guest.email?.trim()) return setError("Enter the guest's email.");
    if (changeStay && lines.length === 0) return setError("Choose at least one room.");
    setBusy(true);
    try {
      onSaved(
        await api.editBooking(booking.id, {
          guest: { ...guest, email: guest.email?.trim() || null },
          ...(changeStay ? { stay: { ...stay, lines, extraIds, code: code.trim() || null } } : {}),
          notifyGuest: notify,
        }),
      );
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <CommonModal
      isOpen
      onClose={onClose}
      size="lg"
      title={`Edit ${booking.reference}`}
      primaryAction={{ label: "Save changes", onPress: save, isPending: busy, isDisabled: busy }}
      secondaryAction={{ label: "Cancel", onPress: onClose }}
    >
      <div className="space-y-5">
        {error && <FormAlert status="danger">{error}</FormAlert>}
        <GuestFields guest={guest} onChange={setGuest} emailRequired={booking.source === "WEBSITE"} />

        {canChangeStay && (
          <label className="flex items-center gap-2 text-sm font-medium text-ink">
            <input type="checkbox" checked={changeStay} onChange={(event) => setChangeStay(event.target.checked)} />
            Change dates, guests or rooms
          </label>
        )}
        {changeStay && (
          <div className="space-y-3">
            <StayFields
              stay={stay}
              onChange={(next) => {
                setStay(next);
              }}
              lockCheckIn={booking.status === "CHECKED_IN"}
            />
            {availabilityError && <FormAlert status="danger">{availabilityError}</FormAlert>}
            {!availability ? (
              loading && <Spinner />
            ) : (
              <>
                <RoomLinesPicker availability={availability} lines={lines} onChange={setLines} />
                <PriceChoiceFields extras={availability.extras} extraIds={extraIds} onExtras={setExtraIds} code={code} onCode={setCode} codeMessage={code.trim() ? (quote?.codeMessage ?? null) : null} />
                <QuoteSummary quote={quote} error={quoteError} />
                <div className="space-y-1 rounded-lg bg-surface-muted px-3 py-2 text-sm">
                  <div className="flex justify-between">
                    <span>Now {rupees(booking.totalPaise)}</span>
                    <span className="font-semibold">New total {rupees(price.totalPaise)}</span>
                  </div>
                  {price.totalPaise > keeps ? (
                    <p className="text-xs text-amber-700">{rupees(price.totalPaise - keeps)} will be due from the guest.</p>
                  ) : price.totalPaise < keeps ? (
                    <p className="text-xs text-sky-700">The guest will have paid {rupees(keeps - price.totalPaise)} extra. You can refund it from the booking.</p>
                  ) : null}
                  <p className="text-xs text-ink-muted">Priced at today's room rates, date prices and offers.</p>
                </div>
              </>
            )}
          </div>
        )}

        {booking.guestEmail && (
          <label className="flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" checked={notify} onChange={(event) => setNotify(event.target.checked)} />
            Email the guest the updated booking
          </label>
        )}
      </div>
    </CommonModal>
  );
}
