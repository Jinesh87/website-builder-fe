import { ShoppingBag } from "lucide-react";
import WebsiteFeaturePage from "../../components/app/WebsiteFeaturePage.tsx";
import ShopPanel from "../../components/shop/ShopPanel.tsx";
import { useShopWebsites } from "../../hooks/use-shop-websites.ts";

/**
 * Client "Shop" page: pick one of the client's websites that has the shop
 * feature, then manage that website's shop. The chosen website lives in
 * `?website=<id>` so the page can be linked and survives a reload.
 */
export default function ShopPage() {
  return (
    <WebsiteFeaturePage
      title="Shop"
      describeOne={(name) => `Products, orders and payments for ${name}.`}
      describeMany="Choose a website to manage its shop."
      empty={{
        icon: ShoppingBag,
        title: "No shop yet",
        text: "The shop isn't available for your websites. Contact us to have it turned on.",
      }}
      picker={useShopWebsites()}
    >
      {(website, setWebsite) => <ShopPanel key={website.id} website={website} onChange={setWebsite} settingsInSidebar />}
    </WebsiteFeaturePage>
  );
}
