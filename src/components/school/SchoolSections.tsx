import type { WebsiteDetail } from "../../api/websites.ts";
import type { ShopSection } from "../shop/shop-sections.ts";
import SchoolClassesPanel from "./SchoolClassesPanel.tsx";
import SchoolDownloadsPanel from "./SchoolDownloadsPanel.tsx";
import SchoolLetterPanel from "./SchoolLetterPanel.tsx";
import SchoolNewsPanel from "./SchoolNewsPanel.tsx";
import SchoolRecordsPanel from "./SchoolRecordsPanel.tsx";

/** The Shop views only school template sites have. */
export default function SchoolSections({ section, website }: { section: ShopSection; website: WebsiteDetail }) {
  switch (section) {
    case "school-admissions":
      return <SchoolRecordsPanel key="applications" website={website} kind="APPLICATION" />;
    case "school-visits":
      return <SchoolRecordsPanel key="visits" website={website} kind="VISIT" />;
    case "school-classes":
      return <SchoolClassesPanel website={website} />;
    case "school-downloads":
      return <SchoolDownloadsPanel website={website} />;
    case "school-news":
      return <SchoolNewsPanel website={website} />;
    case "school-letter":
      return <SchoolLetterPanel website={website} />;
    default:
      return null;
  }
}
