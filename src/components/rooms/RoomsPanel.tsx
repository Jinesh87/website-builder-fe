import { useEffect, useMemo, useState } from "react";
import { Spinner } from "@heroui/react";
import { errorMessage } from "../../api/http.ts";
import { roomsApi, type RoomsOverview } from "../../api/rooms.ts";
import type { WebsiteDetail } from "../../api/websites.ts";
import ShopRazorpayPanel from "../shop/ShopRazorpayPanel.tsx";
import { useMay } from "../../auth/use-may.ts";
import FormAlert from "../ui/FormAlert.tsx";
import RoomBookingsList from "./RoomBookingsList.tsx";
import RoomCalendarTab from "./RoomCalendarTab.tsx";
import RoomPricesPanel from "./RoomPricesPanel.tsx";
import RoomReportsTab from "./RoomReportsTab.tsx";
import RoomSettingsCard from "./RoomSettingsCard.tsx";
import RoomTypesList from "./RoomTypesList.tsx";
import RoomWhatsApp from "./RoomWhatsApp.tsx";

type Tab = "bookings" | "calendar" | "reports" | "rooms" | "prices" | "settings" | "payments";

const TABS: { id: Tab; label: string }[] = [
  { id: "bookings", label: "Bookings" },
  { id: "calendar", label: "Calendar" },
  { id: "reports", label: "Reports" },
  { id: "rooms", label: "Room types" },
  { id: "prices", label: "Prices & offers" },
  { id: "settings", label: "Settings" },
  { id: "payments", label: "Payments" },
];

const tabClass = (active: boolean) =>
  `-mb-px whitespace-nowrap border-b-2 px-3 py-2 text-sm transition-colors ${active ? "border-ink font-medium text-ink" : "border-transparent text-ink-muted hover:text-ink"}`;

/** The front desk: the tabs staff get. The rest is the owner's. */
const STAFF_TABS: Tab[] = ["bookings", "calendar"];

/** Room booking app of one website: bookings, room types, booking rules and the Razorpay account guests pay into. */
export default function RoomsPanel({ website }: { website: WebsiteDetail }) {
  const api = useMemo(() => roomsApi(website.id), [website.id]);
  const [overview, setOverview] = useState<RoomsOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab | null>(null);
  const { isStaff } = useMay();
  const tabs = isStaff ? TABS.filter((item) => STAFF_TABS.includes(item.id)) : TABS;

  useEffect(() => {
    api
      .overview()
      .then((data) => {
        setOverview(data);
        setTab((current) => current ?? (data.rooms.length || isStaff ? "bookings" : "rooms"));
      })
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [api, isStaff]);

  if (error) return <FormAlert status="danger">{error}</FormAlert>;
  if (!overview || !tab) return <Spinner />;

  return (
    <section className="space-y-4">
      {!overview.paymentsReady && !isStaff && tab !== "payments" && (
        <FormAlert status="warning">
          Guests pay online when they book, so connect Razorpay first.{" "}
          <button type="button" className="font-medium underline" onClick={() => setTab("payments")}>
            Set up payments
          </button>
        </FormAlert>
      )}
      <div role="tablist" aria-label="Rooms" className="flex gap-1 overflow-x-auto border-b border-line">
        {tabs.map((item) => (
          <button key={item.id} type="button" role="tab" aria-selected={tab === item.id} onClick={() => setTab(item.id)} className={tabClass(tab === item.id)}>
            {item.label}
          </button>
        ))}
      </div>

      {tab === "bookings" && <RoomBookingsList api={api} rooms={overview.rooms} />}
      {tab === "calendar" && <RoomCalendarTab api={api} rooms={overview.rooms} />}
      {tab === "reports" && <RoomReportsTab websiteId={website.id} api={api} />}
      {tab === "prices" && <RoomPricesPanel api={api} rooms={overview.rooms} />}
      {tab === "rooms" && (
        <RoomTypesList api={api} rooms={overview.rooms} clientId={website.clientId} websiteId={website.id} onChange={(rooms) => setOverview({ ...overview, rooms })} />
      )}
      {tab === "settings" && (
        <div className="space-y-6">
          <RoomSettingsCard api={api} settings={overview.settings} onSaved={(settings) => setOverview({ ...overview, settings })} />
          <RoomWhatsApp websiteId={website.id} onEnabled={(whatsappEnabled) => setOverview((current) => current && { ...current, settings: { ...current.settings, whatsappEnabled } })} />
        </div>
      )}
      {tab === "payments" && <ShopRazorpayPanel websiteId={website.id} />}
    </section>
  );
}
