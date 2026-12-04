import { useMemo } from "react";
import PageHeader from "../../components/app/PageHeader.tsx";
import EnquiryInbox from "../../components/enquiries/EnquiryInbox.tsx";
import { adminEnquiryInbox } from "../../components/enquiries/enquiry-inbox.ts";
import { announceEnquiriesChanged } from "../../hooks/use-new-enquiry-count.ts";

export default function EnquiriesPage() {
  const inbox = useMemo(() => adminEnquiryInbox(announceEnquiriesChanged), []);
  return (
    <div className="px-6 py-8 sm:px-8">
      <PageHeader
        title="Enquiries"
        description="Messages from the website contact form. View, reply by email, and track where each one stands."
      />
      <div className="mt-6">
        <EnquiryInbox inbox={inbox} />
      </div>
    </div>
  );
}
