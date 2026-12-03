import { useCallback, useEffect, useState } from "react";
import { Spinner } from "@heroui/react";
import { errorMessage } from "../../../api/http.ts";
import { shopWhatsAppApi, type OfferTemplates, type ShopOffer, type ShopWhatsApp } from "../../../api/shop-whatsapp.ts";
import FormAlert from "../../ui/FormAlert.tsx";
import ShopOfferHistory from "./ShopOfferHistory.tsx";
import ShopOfferTemplatesCard from "./ShopOfferTemplatesCard.tsx";
import { SHOW_CUSTOM_OFFER_TEMPLATES } from "./offer-template-features.ts";
import ShopSendOfferCard from "./ShopSendOfferCard.tsx";
import ShopWhatsAppConnectCard from "./ShopWhatsAppConnectCard.tsx";
import ShopWhatsAppSetupCard from "./ShopWhatsAppSetupCard.tsx";

const REFRESH_MS = 15_000;
const RECENT_MS = 10 * 60_000;

/** Shop → WhatsApp offers: the shop's own number, its offer templates, and sending offers to shoppers who opted in. */
export default function ShopWhatsAppPanel({ websiteId }: { websiteId: string }) {
  const [view, setView] = useState<ShopWhatsApp | null>(null);
  const [offers, setOffers] = useState<ShopOffer[]>([]);
  const [templates, setTemplates] = useState<OfferTemplates | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadOffers = useCallback(() => {
    shopWhatsAppApi.offers(websiteId).then(setOffers).catch(() => undefined);
  }, [websiteId]);

  useEffect(() => {
    shopWhatsAppApi
      .get(websiteId)
      .then(setView)
      .catch((err: unknown) => setError(errorMessage(err)));
    loadOffers();
  }, [websiteId, loadOffers]);

  // Loaded again when the number is connected or changed: review statuses come from that WhatsApp account.
  const connectedNumber = view?.configured ? view.phoneNumberId : null;
  useEffect(() => {
    shopWhatsAppApi
      .templates(websiteId)
      .then(setTemplates)
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [websiteId, connectedNumber]);

  // Until custom templates are released, only single-product templates are shown.
  const visibleTemplates = templates && !SHOW_CUSTOM_OFFER_TEMPLATES
    ? { ...templates, templates: templates.templates.filter((template) => template.kind === "SINGLE") }
    : templates;

  // Delivery counts move while an offer is going out and for a while after.
  const sending = offers.some((offer) => offer.counts.queued > 0 || Date.now() - Date.parse(offer.createdAt) < RECENT_MS);
  useEffect(() => {
    if (!sending) return;
    const timer = window.setInterval(loadOffers, REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [sending, loadOffers]);

  if (error) return <FormAlert status="danger">{error}</FormAlert>;
  if (!view || !visibleTemplates) {
    return (
      <div className="grid place-items-center py-20">
        <Spinner aria-label="Loading WhatsApp" />
      </div>
    );
  }

  const approved = visibleTemplates.templates.some((template) => template.live);
  const lockedReason = !view.configured
    ? "Step 1: connect your WhatsApp number below."
    : !approved
      ? "Step 2: submit an offer template below; you can send once Meta approves it."
      : !view.enabled
        ? "Offers are switched off. Turn on “Offer WhatsApp messages to shoppers” below."
        : null;
  const sendCard = (
    <ShopSendOfferCard
      websiteId={websiteId}
      view={view}
      templates={visibleTemplates.templates}
      lockedReason={lockedReason}
      onSent={(offer) => setOffers((current) => [offer, ...current])}
    />
  );

  return (
    <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="flex flex-col gap-6 lg:col-span-7 xl:col-span-8">
        {/* Once everything is set up, sending is the daily job, so it moves to the top. */}
        {!lockedReason && sendCard}
        <ShopWhatsAppConnectCard websiteId={websiteId} view={view} onChange={setView} />
        <ShopOfferTemplatesCard websiteId={websiteId} view={view} data={visibleTemplates} onChange={setTemplates} />
        {lockedReason && sendCard}
        <ShopOfferHistory offers={offers} />
      </div>
      <div className="flex flex-col gap-6 lg:col-span-5 xl:col-span-4">
        <ShopWhatsAppSetupCard view={view} />
      </div>
    </div>
  );
}
