import { useMemo } from "react";
import EnquiryInbox from "./EnquiryInbox.tsx";
import { websiteEnquiryInbox } from "./enquiry-inbox.ts";

/** One website's enquiries: messages visitors sent through its contact forms. */
export default function WebsiteEnquiriesPanel({ websiteId, onChanged }: { websiteId: string; onChanged?: () => void }) {
  const inbox = useMemo(() => websiteEnquiryInbox(websiteId, onChanged), [websiteId, onChanged]);
  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-muted">Each enquiry is also emailed to the website's contact email.</p>
      <EnquiryInbox inbox={inbox} />
    </div>
  );
}
