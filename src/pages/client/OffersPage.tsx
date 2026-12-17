import { Megaphone } from "lucide-react";
import WebsiteFeaturePage from "../../components/app/WebsiteFeaturePage.tsx";
import OffersPanel from "../../components/offers/OffersPanel.tsx";
import { useWebsitePicker } from "../../hooks/use-website-picker.ts";

/** Browser storage for the last website picked on the Offers page. */
const SELECTED_WEBSITE_KEY = "offers:selectedWebsiteId";
const everyWebsite = () => true;

/** Client "Offers" page (sidebar): scheduled offer banners and popups for one of the client's websites. */
export default function OffersPage() {
  return (
    <WebsiteFeaturePage
      title="Offers"
      describeOne={(name) => `Offers that go live and come down by themselves on ${name}.`}
      describeMany="Choose a website to schedule its offers."
      empty={{
        icon: Megaphone,
        title: "Create a website first",
        text: "You don't have a website yet. Create one in My websites, then come back here to schedule offers.",
      }}
      picker={useWebsitePicker(SELECTED_WEBSITE_KEY, everyWebsite, "offers")}
    >
      {(website) => <OffersPanel key={website.id} websiteId={website.id} clientId={website.clientId} shopOn={Boolean(website.shopFeatureEnabled && website.shopEnabled)} />}
    </WebsiteFeaturePage>
  );
}
