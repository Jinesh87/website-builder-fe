import { appointmentWhatsAppApi, type BookingWhatsApp } from "../../api/appointment-whatsapp.ts";
import WhatsAppUpdatesCard from "../whatsapp/WhatsAppUpdatesCard.tsx";

const SAMPLE = ["Priya", "your business", "Tue, 15 Dec, 10:30 am – 11:00 am"];

const KIND_LABEL: Record<string, string> = {
  requested: "Request received",
  confirmed: "Confirmed",
  rescheduled: "Moved",
  cancelled: "Cancelled",
  reminder: "Reminder",
  completed: "Thank you",
};

/** Appointments → WhatsApp: turn booking updates on, get the message templates approved, see what was sent. */
export default function AppointmentWhatsAppCard({
  websiteId,
  view,
  businessName,
  onChange,
}: {
  websiteId: string;
  view: BookingWhatsApp;
  businessName: string;
  onChange: (view: BookingWhatsApp) => void;
}) {
  const api = appointmentWhatsAppApi(websiteId);
  return (
    <WhatsAppUpdatesCard
      view={view}
      title="Booking updates on WhatsApp"
      subtitle="Request received, confirmed, moved, cancelled, reminder and thank-you messages, along with the emails."
      switchLabel="Send booking updates on WhatsApp"
      switchHelp="Visitors see “Send me updates on WhatsApp” when they book. Only those who tick it and give their number get messages; replying STOP turns them off."
      preview={(body) => body.replace(/\{\{(\d)\}\}/g, (_, n: string) => (n === "2" ? businessName || SAMPLE[1] : (SAMPLE[Number(n) - 1] ?? "")))}
      recent={view.recent.map((message) => ({ id: message.id, who: message.fullName, what: KIND_LABEL[message.kind] ?? message.kind, toPhone: message.toPhone, at: message.createdAt, status: message.status, error: message.error }))}
      actions={{ refresh: api.get, setEnabled: api.setEnabled, submitTemplates: api.submitTemplates }}
      onChange={onChange}
    />
  );
}
