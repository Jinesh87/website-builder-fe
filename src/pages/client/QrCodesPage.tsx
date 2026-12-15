import { QrCode } from "lucide-react";
import WebsiteFeaturePage from "../../components/app/WebsiteFeaturePage.tsx";
import QrCodesPanel from "../../components/qr-codes/QrCodesPanel.tsx";
import { useWebsitePicker } from "../../hooks/use-website-picker.ts";

const everyWebsite = () => true;

/** Client "QR codes" page: pick a website, then make and download its QR codes. */
export default function QrCodesPage() {
  const picker = useWebsitePicker("qr-codes:selectedWebsiteId", everyWebsite, "all");
  return (
    <WebsiteFeaturePage
      title="QR codes"
      describeOne={(name) => `QR codes for ${name}.`}
      describeMany="Choose a website to make QR codes for it."
      empty={{
        icon: QrCode,
        title: "No websites yet",
        text: "Create a website first, then make QR codes for its pages and products.",
      }}
      picker={picker}
    >
      {(website) => <QrCodesPanel key={website.id} website={website} />}
    </WebsiteFeaturePage>
  );
}
