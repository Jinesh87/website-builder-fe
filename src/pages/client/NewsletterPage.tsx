import { Mail } from "lucide-react";
import WebsiteFeaturePage from "../../components/app/WebsiteFeaturePage.tsx";
import NewsletterPanel from "../../components/newsletter/NewsletterPanel.tsx";
import { useWebsitePicker } from "../../hooks/use-website-picker.ts";

/** Client "Newsletter" page: pick a website, then see its subscribers and send newsletters. */
export default function NewsletterPage() {
  const picker = useWebsitePicker("newsletter:selectedWebsiteId", (item) => item.newsletterFeatureEnabled, "newsletter");
  return (
    <WebsiteFeaturePage
      title="Newsletter"
      describeOne={(name) => `Subscribers and newsletters of ${name}.`}
      describeMany="Choose a website to see its subscribers and send newsletters."
      empty={{
        icon: Mail,
        title: "No newsletter yet",
        text: "You need a website, and Newsletter installed under Apps.",
      }}
      picker={picker}
    >
      {(website) => <NewsletterPanel key={website.id} website={website} />}
    </WebsiteFeaturePage>
  );
}
