import { adminEnquiriesApi } from "../../api/admin-enquiries.ts";
import { websiteEnquiriesApi, type EnquiriesApi } from "../../api/enquiries.ts";

/** Which enquiries an inbox shows, and how it talks about them. */
export type EnquiryInboxConfig = {
  api: EnquiriesApi;
  /** Where new enquiries are emailed, e.g. "the sales inbox". */
  inboxName: string;
  /** Where the messages come from, e.g. "the contact page". */
  sourceName: string;
  notesHint: string;
  /** Page to fix email sending when it isn't set up. */
  emailSettingsHref: string;
  /** Tells badges elsewhere to refresh. */
  onChanged?: () => void;
};

export function adminEnquiryInbox(onChanged: () => void): EnquiryInboxConfig {
  return {
    api: adminEnquiriesApi,
    inboxName: "the sales inbox",
    sourceName: "the contact page",
    notesHint: "Only Super Admins can see notes.",
    emailSettingsHref: "/admin/settings/email",
    onChanged,
  };
}

export function websiteEnquiryInbox(websiteId: string, onChanged?: () => void): EnquiryInboxConfig {
  return {
    api: websiteEnquiriesApi(websiteId),
    inboxName: "your inbox",
    sourceName: "your website",
    notesHint: "Only you and your team can see notes.",
    emailSettingsHref: "/account?tab=email",
    onChanged,
  };
}
