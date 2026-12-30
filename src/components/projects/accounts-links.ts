import { RECORD_PARAM, type RecordSection } from "../accounts/accounts-sections.ts";

/** A link that opens one Accounts record (invoice, quotation, purchase) of the website. */
export const accountsRecordLink = (websiteId: string, section: RecordSection, id: string) =>
  `/accounts?website=${websiteId}&section=${section}&${RECORD_PARAM[section]}=${id}`;

/** A project's bill: an Accounts invoice, or the shop order the project started from. */
export const billLink = (websiteId: string, bill: { id: string; kind: string }) =>
  bill.kind === "order" ? `/shop?website=${websiteId}&section=orders&order=${bill.id}` : accountsRecordLink(websiteId, "invoices", bill.id);

export const INVOICE_STATUS = {
  paid: { label: "Paid", tone: "good" },
  partial: { label: "Part paid", tone: "wait" },
  unpaid: { label: "Unpaid", tone: "late" },
  cancelled: { label: "Cancelled", tone: "quiet" },
} as const;
