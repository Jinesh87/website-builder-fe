import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Label, Switch } from "@heroui/react";
import { appointmentSlotsApi, type AppointmentSlot } from "../../api/appointments.ts";
import { errorMessage } from "../../api/http.ts";
import { websitesApi, type WebsiteDetail } from "../../api/websites.ts";
import { useMay } from "../../auth/use-may.ts";
import FormAlert from "../ui/FormAlert.tsx";
import AppointmentSlotList from "./AppointmentSlotList.tsx";
import AppointmentSlotPlanner from "./AppointmentSlotPlanner.tsx";
import AppointmentBookings from "./AppointmentBookings.tsx";
import AppointmentRules from "./AppointmentRules.tsx";
import AppointmentWhatsApp from "./AppointmentWhatsApp.tsx";
import { APPOINTMENT_BOOKINGS_ENABLED } from "../../config/features.ts";

type View = "bookings" | "slots" | "settings" | "whatsapp";
const VIEWS: { id: View; label: string }[] = [
  { id: "bookings", label: "Bookings" },
  { id: "slots", label: "Time slots" },
  { id: "settings", label: "Settings" },
  { id: "whatsapp", label: "WhatsApp" },
];

/** Website → Appointments: turn booking on, add the slots visitors can book, and manage them. */
export default function AppointmentsPanel({
  website,
  onChange,
}: {
  website: WebsiteDetail;
  onChange: (website: WebsiteDetail) => void;
}) {
  // Switching it on, booking rules and WhatsApp are the owner's.
  const { isStaff } = useMay();
  const views = isStaff ? VIEWS.filter((item) => item.id === "bookings" || item.id === "slots") : VIEWS;
  const [turning, setTurning] = useState(false);
  const [turnError, setTurnError] = useState<string | null>(null);
  const [slots, setSlots] = useState<AppointmentSlot[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  // The sub-tab lives in ?section= so the sidebar links (Bookings, Time slots, …) open it directly.
  const [searchParams, setSearchParams] = useSearchParams();
  const section = searchParams.get("section");
  const chosen: View = views.some((item) => item.id === section) ? (section as View) : "bookings";
  const setView = (next: View) =>
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        params.set("section", next);
        return params;
      },
      { replace: true },
    );
  // Bookings are hidden until release (APPOINTMENT_BOOKINGS_ENABLED): only Time slots show.
  const view: View = APPOINTMENT_BOOKINGS_ENABLED ? chosen : "slots";

  const load = useCallback(async () => {
    if (!website.appointmentsEnabled) return;
    setLoading(true);
    setLoadError(null);
    try {
      setSlots(await appointmentSlotsApi(website.id).list());
    } catch (err) {
      setLoadError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [website.id, website.appointmentsEnabled]);

  useEffect(() => {
    void load();
  }, [load]);

  async function setEnabled(appointmentsEnabled: boolean) {
    setTurning(true);
    setTurnError(null);
    try {
      onChange(await websitesApi.update(website.id, { appointmentsEnabled }));
    } catch (err) {
      setTurnError(errorMessage(err));
    } finally {
      setTurning(false);
    }
  }

  const on = website.appointmentsEnabled;
  if (isStaff && !on) return <FormAlert status="warning">Appointments are off on this website. The business owner can turn them on.</FormAlert>;
  return (
    <div className="space-y-4">
      {!isStaff && (
      <section className="rounded-xl border border-line bg-surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="text-base font-semibold text-ink">Appointments</h2>
            <p className="mt-1 text-sm text-ink-body">
              {on
                ? "Slots stay saved if you turn appointments off."
                : website.shopEnabled
                  ? "This website has the shop on. A website can take shop orders or appointments, not both, so turn the shop off first."
                  : "Turn appointments on for this website, then add the time slots visitors can book."}
            </p>
          </div>
          <Switch isSelected={on} onChange={setEnabled} isDisabled={turning || (!on && website.shopEnabled)}>
            <Switch.Content>
              <Switch.Control>
                <Switch.Thumb />
              </Switch.Control>
              <Label className="text-sm text-ink">{on ? "Appointments on" : "Appointments off"}</Label>
            </Switch.Content>
          </Switch>
        </div>
        {turnError && (
          <div className="mt-4">
            <FormAlert status="danger">{turnError}</FormAlert>
          </div>
        )}
      </section>
      )}

      {on && APPOINTMENT_BOOKINGS_ENABLED && (
        <div role="tablist" aria-label="Appointments" className="flex gap-1 rounded-lg border border-line bg-surface p-1">
          {views.map((item) => (
            <button key={item.id} type="button" role="tab" aria-selected={view === item.id} onClick={() => setView(item.id)}
              className={`flex-1 rounded-md px-3 py-2 text-sm ${view === item.id ? "bg-brand/10 font-medium text-brand" : "text-ink-body hover:bg-canvas"}`}>
              {item.label}
            </button>
          ))}
        </div>
      )}
      {on && view === "bookings" && <AppointmentBookings websiteId={website.id} />}
      {on && view === "settings" && <AppointmentRules websiteId={website.id} />}
      {on && view === "whatsapp" && <AppointmentWhatsApp websiteId={website.id} />}
      {on && view === "slots" && (
        <>
          <AppointmentSlotPlanner websiteId={website.id} onCreated={() => void load()} />
          {loadError ? (
            <FormAlert status="danger">{loadError}</FormAlert>
          ) : (
            <AppointmentSlotList websiteId={website.id} slots={slots} loading={loading} onChanged={() => void load()} />
          )}
        </>
      )}
    </div>
  );
}
