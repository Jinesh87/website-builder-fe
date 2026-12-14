import { useCallback, useEffect, useState } from "react";
import { Spinner } from "@heroui/react";
import { appointmentWhatsAppApi, type BookingWhatsApp } from "../../api/appointment-whatsapp.ts";
import { errorMessage } from "../../api/http.ts";
import { shopWhatsAppApi, type ShopWhatsApp } from "../../api/shop-whatsapp.ts";
import FormAlert from "../ui/FormAlert.tsx";
import ShopWhatsAppConnectCard from "../shop/whatsapp/ShopWhatsAppConnectCard.tsx";
import ShopWhatsAppSetupCard from "../shop/whatsapp/ShopWhatsAppSetupCard.tsx";
import AppointmentWhatsAppCard from "./AppointmentWhatsAppCard.tsx";

/**
 * Website → Appointments → WhatsApp. The number is the same connection the shop uses for offers (one per
 * website); here it sends booking updates instead.
 */
export default function AppointmentWhatsApp({ websiteId }: { websiteId: string }) {
  const [number, setNumber] = useState<ShopWhatsApp | null>(null);
  const [bookings, setBookings] = useState<BookingWhatsApp | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadBookings = useCallback(() => {
    appointmentWhatsAppApi(websiteId)
      .get()
      .then(setBookings)
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [websiteId]);

  useEffect(() => {
    shopWhatsAppApi
      .get(websiteId)
      .then(setNumber)
      .catch((err: unknown) => setError(errorMessage(err)));
    loadBookings();
  }, [websiteId, loadBookings]);

  if (error) return <FormAlert status="danger">{error}</FormAlert>;
  if (!number || !bookings) {
    return (
      <div className="grid place-items-center py-20">
        <Spinner aria-label="Loading WhatsApp" />
      </div>
    );
  }

  return (
    <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="flex flex-col gap-6 lg:col-span-7 xl:col-span-8">
        <AppointmentWhatsAppCard websiteId={websiteId} view={bookings} businessName={number.shopName} onChange={setBookings} />
        <ShopWhatsAppConnectCard
          websiteId={websiteId}
          view={number}
          purpose="bookings"
          onChange={(next) => {
            setNumber(next);
            loadBookings();
          }}
        />
      </div>
      <div className="lg:col-span-5 xl:col-span-4">
        <ShopWhatsAppSetupCard view={number} purpose="bookings" />
      </div>
    </div>
  );
}
