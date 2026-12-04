import { enquiriesApi } from "./enquiries.ts";

export type {
  Enquiry,
  EnquiryActivity,
  EnquiryActivityKind,
  EnquiryCounts,
  EnquiryDetail,
  EnquiryEmailStatus,
  EnquiryList,
  EnquiryListParams,
  EnquiryReply,
  EnquiryStatus,
  EnquiryUpdate,
} from "./enquiries.ts";

/** Messages from the platform's own contact page (Super Admin). */
export const adminEnquiriesApi = enquiriesApi("/admin/enquiries");
