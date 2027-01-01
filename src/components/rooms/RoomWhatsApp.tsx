import { useCallback, useEffect, useMemo, useState } from "react";
import { Spinner } from "@heroui/react";
import { errorMessage } from "../../api/http.ts";
import { ROOM_MESSAGE_LABEL, roomWhatsAppApi, type RoomWhatsApp as RoomWhatsAppView } from "../../api/room-whatsapp.ts";
import { shopWhatsAppApi, type ShopWhatsApp } from "../../api/shop-whatsapp.ts";
import ShopWhatsAppConnectCard from "../shop/whatsapp/ShopWhatsAppConnectCard.tsx";
import ShopWhatsAppSetupCard from "../shop/whatsapp/ShopWhatsAppSetupCard.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import WhatsAppUpdatesCard from "../whatsapp/WhatsAppUpdatesCard.tsx";

const SAMPLE = ["Priya", "your hotel", "RB-7K2M9Q", "Thu, 14 Jan 2027 to Sat, 16 Jan 2027"];

/**
 * Rooms → Settings → WhatsApp. The number is the website's one WhatsApp connection (the same one the shop and
 * appointments use); here it sends room booking updates to guests who ask for them.
 */
export default function RoomWhatsApp({ websiteId, onEnabled }: { websiteId: string; onEnabled: (enabled: boolean) => void }) {
  const api = useMemo(() => roomWhatsAppApi(websiteId), [websiteId]);
  const [number, setNumber] = useState<ShopWhatsApp | null>(null);
  const [view, setView] = useState<RoomWhatsAppView | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    api
      .get()
      .then(setView)
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [api]);

  useEffect(() => {
    shopWhatsAppApi
      .get(websiteId)
      .then(setNumber)
      .catch((err: unknown) => setError(errorMessage(err)));
    load();
  }, [websiteId, load]);

  if (error) return <FormAlert status="danger">{error}</FormAlert>;
  if (!number || !view) {
    return (
      <div className="grid place-items-center py-12">
        <Spinner aria-label="Loading WhatsApp" />
      </div>
    );
  }

  const hotel = number.shopName || SAMPLE[1];
  return (
    <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="flex flex-col gap-6 lg:col-span-7 xl:col-span-8">
        <WhatsAppUpdatesCard
          view={view}
          title="Booking updates on WhatsApp"
          subtitle="Confirmed, payment received, changed, cancelled and refund messages along with the emails, plus a reminder the day before check-in."
          switchLabel="Send booking updates to guests on WhatsApp"
          switchHelp="Guests see “Send me updates on WhatsApp” when they book; desk bookings have it ticked unless you untick it. Replying STOP turns them off."
          preview={(body) => body.replace(/\{\{(\d)\}\}/g, (_, n: string) => (n === "2" ? hotel : (SAMPLE[Number(n) - 1] ?? "")))}
          recent={view.recent.map((message) => ({
            id: message.id,
            who: `${message.reference} · ${message.guestName}`,
            what: ROOM_MESSAGE_LABEL[message.kind] ?? message.kind,
            toPhone: message.toPhone,
            at: message.sentAt,
            status: message.status,
            error: message.error,
          }))}
          actions={{ refresh: api.get, setEnabled: api.setEnabled, submitTemplates: api.submitTemplates }}
          onChange={(next) => {
            setView(next);
            onEnabled(next.enabled);
          }}
        />
        <ShopWhatsAppConnectCard
          websiteId={websiteId}
          view={number}
          purpose="bookings"
          onChange={(next) => {
            setNumber(next);
            load();
          }}
        />
      </div>
      <div className="lg:col-span-5 xl:col-span-4">
        <ShopWhatsAppSetupCard view={number} purpose="bookings" />
      </div>
    </div>
  );
}
