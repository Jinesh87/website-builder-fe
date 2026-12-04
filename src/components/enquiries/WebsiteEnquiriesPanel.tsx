import { useMemo } from "react";
import EnquiryInbox from "./EnquiryInbox.tsx";
import { websiteEnquiryInbox } from "./enquiry-inbox.ts";

/** The Enquiries tab of a website: messages visitors sent through its contact forms. */
export default function WebsiteEnquiriesPanel({ websiteId, onChanged }: { websiteId: string; onChanged?: () => void }) {
  const inbox = useMemo(() => websiteEnquiryInbox(websiteId, onChanged), [websiteId, onChanged]);
  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-muted">
        Messages visitors send through your website's contact forms. Each one is also emailed to your website's contact
        email; reply, add notes and track where each one stands here.
      </p>
      <EnquiryInbox inbox={inbox} />
    </div>
  );
}
