import { PartyPopper } from "lucide-react";
import WebsiteFeaturePage from "../../components/app/WebsiteFeaturePage.tsx";
import FestivalsPanel from "../../components/festivals/FestivalsPanel.tsx";
import { useWebsitePicker } from "../../hooks/use-website-picker.ts";

/** Browser storage for the last website picked on the Festival display page. */
const SELECTED_WEBSITE_KEY = "festivals:selectedWebsiteId";
const everyWebsite = () => true;

/** "Festival display" page (client and Super Admin sidebars): scheduled festival looks for one website. */
export default function FestivalsPage() {
  return (
    <WebsiteFeaturePage
      title="Festival display"
      describeOne={(name) => `Festival greetings and decorations that go up and come down by themselves on ${name}.`}
      describeMany="Choose a website to schedule its festival looks."
      empty={{
        icon: PartyPopper,
        title: "Create a website first",
        text: "You don't have a website yet. Create one in My websites, then come back here to add festivals.",
      }}
      picker={useWebsitePicker(SELECTED_WEBSITE_KEY, everyWebsite, "festivals")}
    >
      {(website) => <FestivalsPanel key={website.id} websiteId={website.id} />}
    </WebsiteFeaturePage>
  );
}
