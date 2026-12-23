import { ScanLine } from "lucide-react";
import WebsiteFeaturePage from "../../components/app/WebsiteFeaturePage.tsx";
import ProductionPanel from "../../components/production/ProductionPanel.tsx";
import { useWebsitePicker } from "../../hooks/use-website-picker.ts";

const everyWebsite = () => true;

/** Client "Production QR" page: pick a website, then upload SketchUp releases for its address. */
export default function ProductionPage() {
  const picker = useWebsitePicker("production:selectedWebsiteId", everyWebsite, "all");
  return (
    <WebsiteFeaturePage
      title="Production QR"
      describeOne={(name) => `Release links on ${name}.`}
      describeMany="Choose the website whose address the release links use."
      empty={{
        icon: ScanLine,
        title: "No websites yet",
        text: "Release links live on your website's address, so create and publish a website first.",
      }}
      picker={picker}
    >
      {(website) => <ProductionPanel key={website.id} website={website} />}
    </WebsiteFeaturePage>
  );
}
