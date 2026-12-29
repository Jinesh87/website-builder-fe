import { BedDouble } from "lucide-react";
import WebsiteFeaturePage from "../../components/app/WebsiteFeaturePage.tsx";
import RoomsPanel from "../../components/rooms/RoomsPanel.tsx";
import { useWebsitePicker } from "../../hooks/use-website-picker.ts";

const everyWebsite = () => true;

/** Client "Rooms" page: pick a website, then manage its room types and online bookings. */
export default function RoomsPage() {
  const picker = useWebsitePicker("rooms:selectedWebsiteId", everyWebsite, "all");
  return (
    <WebsiteFeaturePage
      title="Rooms"
      describeOne={(name) => `Online room booking on ${name}.`}
      describeMany="Choose the website guests book rooms on."
      empty={{
        icon: BedDouble,
        title: "No websites yet",
        text: "Guests book rooms on your website, so create a website first.",
      }}
      picker={picker}
    >
      {(website) => <RoomsPanel key={website.id} website={website} />}
    </WebsiteFeaturePage>
  );
}
