import { useState } from "react";
import { Spinner } from "@heroui/react";
import { errorMessage } from "../../api/http.ts";
import { rupees, type DeskGuest, type DeskPayment, type HotelPaymentMethod, type LineInput, type PayPlan, type RoomBooking, type RoomsApi, type StayInput } from "../../api/rooms.ts";
import CommonModal from "../ui/AppModal.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import SelectInput from "../ui/SelectInput.tsx";
import TextInput from "../ui/TextInput.tsx";
import { advanceOf, GuestFields, RoomLinesPicker, StayFields } from "./RoomDeskParts.tsx";
import { PriceChoiceFields, QuoteSummary, useDeskQuote } from "./RoomDeskPricing.tsx";
import { useDeskAvailability } from "./useDeskAvailability.ts";

type Mode = DeskPayment["mode"];

const pad = (value: number) => String(value).padStart(2, "0");
const isoDay = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const addDays = (value: string, days: number) => {
  const date = new Date(`${value}T00:00:00`);
  date.setDate(date.getDate() + days);
  return isoDay(date);
};

const MODES: { id: Mode; label: string; hint: string }[] = [
  { id: "DESK", label: "Paid now at the desk", hint: "Cash, UPI or card, in full or part" },
  { id: "LINK", label: "Send a pay link", hint: "The guest pays online from their phone" },
  { id: "LATER", label: "Pay at the hotel later", hint: "Nothing paid yet" },
];
const METHODS: { value: HotelPaymentMethod; label: string }[] = [
  { value: "CASH", label: "Cash" },
  { value: "UPI", label: "UPI" },
  { value: "CARD", label: "Card" },
  { value: "OTHER", label: "Other" },
];

/** A walk-in or phone booking: dates, rooms (only free ones), guest, and how they pay. Confirmed at once. */
export default function RoomDeskBookingDialog({ api, onCreated, onClose }: { api: RoomsApi; onCreated: (booking: RoomBooking) => void; onClose: () => void }) {
  const today = isoDay(new Date());
  const [stay, setStay] = useState<StayInput>({ checkIn: today, checkOut: addDays(today, 1), adults: 2, children: 0 });
  const [lines, setLines] = useState<LineInput[]>([]);
  const [guest, setGuest] = useState<DeskGuest>({ name: "", phone: "", email: "", address: "", requests: "" });
  const [mode, setMode] = useState<Mode>("DESK");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<HotelPaymentMethod>("CASH");
  const [plan, setPlan] = useState<PayPlan>("FULL");
  const [notify, setNotify] = useState(true);
  const [whatsapp, setWhatsapp] = useState(true);
  const [extraIds, setExtraIds] = useState<string[]>([]);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { availability, error: availabilityError, loading } = useDeskAvailability(api, stay);
  const { quote, error: quoteError } = useDeskQuote(api, stay, lines, extraIds, code);
  const price = { totalPaise: quote?.totalPaise ?? 0 };
  const advance = availability ? advanceOf(price.totalPaise, availability.advanceBps) : 0;

  function changeStay(next: StayInput) {
    setStay(next.checkOut <= next.checkIn ? { ...next, checkOut: addDays(next.checkIn, 1) } : next);
    setLines([]);
  }

  async function save() {
    setError(null);
    if (!availability || lines.length === 0) return setError("Choose at least one room.");
    if (!quote) return setError("Wait a moment for the price.");
    if (guest.name.trim().length < 2) return setError("Enter the guest's name.");
    if (!/^\+?[0-9][0-9 -]{6,18}$/.test(guest.phone.trim())) return setError("Enter a valid mobile number.");
    let payment: DeskPayment;
    if (mode === "DESK") {
      const rupeesPaid = amount.trim() === "" ? price.totalPaise / 100 : Number(amount.trim());
      if (!Number.isFinite(rupeesPaid) || rupeesPaid <= 0) return setError("Enter the amount paid, e.g. 2000.");
      const amountPaise = Math.round(rupeesPaid * 100);
      if (amountPaise > price.totalPaise) return setError(`The total is ${rupees(price.totalPaise)}.`);
      payment = { mode, amountPaise, method };
    } else if (mode === "LINK") {
      payment = { mode, plan };
    } else {
      payment = { mode };
    }
    setBusy(true);
    try {
      onCreated(await api.createBooking({ ...stay, lines, extraIds, code: code.trim() || null, guest: { ...guest, email: guest.email?.trim() || null, whatsappUpdates: whatsapp }, payment, notifyGuest: notify }));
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
      title="New booking"
      subtitle="For a walk-in or phone guest. It is confirmed straight away."
      primaryAction={{ label: price.totalPaise ? `Book · ${rupees(price.totalPaise)}` : "Book", onPress: save, isPending: busy, isDisabled: busy || lines.length === 0 }}
      secondaryAction={{ label: "Cancel", onPress: onClose }}
    >
      <div className="space-y-5">
        {error && <FormAlert status="danger">{error}</FormAlert>}
        <StayFields stay={stay} onChange={changeStay} minDate={today} />
        {availabilityError && <FormAlert status="danger">{availabilityError}</FormAlert>}
        {!availability ? (
          loading && <Spinner />
        ) : (
          <>
            <RoomLinesPicker availability={availability} lines={lines} onChange={setLines} />
            {lines.length > 0 && (
              <>
                <PriceChoiceFields extras={availability.extras} extraIds={extraIds} onExtras={setExtraIds} code={code} onCode={setCode} codeMessage={code.trim() ? (quote?.codeMessage ?? null) : null} />
                <QuoteSummary quote={quote} error={quoteError} />
              </>
            )}
          </>
        )}

        <GuestFields guest={guest} onChange={setGuest} />

        <fieldset className="space-y-2">
          <legend className="mb-1 text-sm font-medium text-ink">Payment</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {MODES.map((item) => (
              <label key={item.id} className={`flex cursor-pointer gap-2 rounded-lg border p-2.5 text-sm ${mode === item.id ? "border-ed-accent bg-ed-accent/5" : "border-line"}`}>
                <input type="radio" name="deskPayMode" checked={mode === item.id} onChange={() => setMode(item.id)} className="mt-0.5" />
                <span>
                  <span className="font-medium text-ink">{item.label}</span>
                  <span className="block text-xs text-ink-muted">{item.hint}</span>
                </span>
              </label>
            ))}
          </div>
          {mode === "DESK" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <TextInput name="paid" label="Amount paid (₹)" placeholder={price.totalPaise ? String(price.totalPaise / 100) : ""} description="Leave empty for the full amount" value={amount} onChange={setAmount} />
              <SelectInput label="Paid by" value={method} onChange={setMethod} options={METHODS} />
            </div>
          )}
          {mode === "LINK" && (
            <div className="space-y-1 text-sm">
              <label className="flex items-center gap-2">
                <input type="radio" name="deskLinkPlan" checked={plan === "FULL"} onChange={() => setPlan("FULL")} /> Full amount {price.totalPaise > 0 && `(${rupees(price.totalPaise)})`}
              </label>
              <label className="flex items-center gap-2">
                <input type="radio" name="deskLinkPlan" checked={plan === "ADVANCE"} onChange={() => setPlan("ADVANCE")} /> Advance first {price.totalPaise > 0 && `(${rupees(advance)}), the rest later`}
              </label>
              <p className="text-xs text-ink-muted">The link is emailed when you add an email. You can also copy it from the booking and send it on WhatsApp.</p>
            </div>
          )}
        </fieldset>

        <label className="flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" checked={notify} onChange={(event) => setNotify(event.target.checked)} />
          Email the guest a confirmation (when an email is given)
        </label>
        {availability?.whatsapp && (
          <label className="flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" checked={whatsapp} onChange={(event) => setWhatsapp(event.target.checked)} />
            Send the guest booking updates on WhatsApp (the guest agreed)
          </label>
        )}
      </div>
    </CommonModal>
  );
}
