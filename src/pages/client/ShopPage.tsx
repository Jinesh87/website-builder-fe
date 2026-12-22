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
  const picker = useShopWebsites();
  // A school website: admissions and fees, not products.
  const school = Boolean(picker.websites?.find((site) => site.id === picker.selectedId)?.hasSchool);
  return (
    <WebsiteFeaturePage
      title={school ? "School" : "Shop"}
      describeOne={(name) => (school ? `Admissions, fees and parents for ${name}.` : `Products, orders and payments for ${name}.`)}
      describeMany={school ? "Choose a website to manage its admissions and fees." : "Choose a website to manage its shop."}
      empty={{
        icon: ShoppingBag,
        title: "No shop yet",
        text: "You need a website, and E-Commerce installed under Apps.",
      }}
      picker={picker}
    >
      {(website, setWebsite) => <ShopPanel key={website.id} website={website} onChange={setWebsite} settingsInSidebar />}
    </WebsiteFeaturePage>
  );
}
