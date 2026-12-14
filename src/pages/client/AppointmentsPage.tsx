import { CalendarClock } from "lucide-react";
import WebsiteFeaturePage from "../../components/app/WebsiteFeaturePage.tsx";
import AppointmentsPanel from "../../components/appointments/AppointmentsPanel.tsx";
import { useAppointmentWebsites } from "../../hooks/use-appointment-websites.ts";

/**
 * Client "Appointments" page (sidebar): pick one of the client's websites that has appointments, then manage
 * its bookings, time slots, settings and WhatsApp. The same panel is the Appointments tab on the website page.
 */
export default function AppointmentsPage() {
  return (
    <WebsiteFeaturePage
      title="Appointments"
      describeOne={(name) => `Bookings and time slots for ${name}.`}
      describeMany="Choose a website to manage its appointments."
      empty={{
        icon: CalendarClock,
        // The menu only shows when the company has appointments, so an empty list means no website yet.
        title: "Create a website first",
        text: "You don't have a website yet. Create one in My websites, then come back here to turn appointments on and add your time slots.",
      }}
      picker={useAppointmentWebsites()}
    >
      {(website, setWebsite) => <AppointmentsPanel key={website.id} website={website} onChange={setWebsite} />}
    </WebsiteFeaturePage>
  );
}
