import type { AccountsItem, InvoiceBuyer, InvoiceDetail, InvoicePaymentMethod, LineAmounts, NewBillPayment, PurchaseDetail, SaleItemInput } from "./accounts.ts";
import { request, requestBlob } from "./http.ts";

/** Accounts, second part: customers, suppliers, payments, quotations, expenses and reports. */

type Page = { page: number; pageSize: number; total: number };
export type PartyKind = "customer" | "supplier";

export type PartyRow = {
  /** Null for a website customer not used in Accounts yet. */
  partyId: string | null;
  shopCustomerId: string | null;
  name: string;
  phone: string | null;
  email: string | null;
  gstin: string | null;
  onWebsite: boolean;
  duePaise: number;
};

export type PartyInput = { name: string; phone: string | null; email: string | null; gstin: string | null; address: string | null; note: string | null };
export type Party = PartyInput & { id: string; kind: PartyKind; onWebsite: boolean };

export type PartyRecord = {
  kind: "invoice" | "website-order" | "quotation" | "purchase";
  id: string;
  number: string;
  date: string;
  status: string;
  totalPaise: number;
  duePaise: number | null;
};

export type PartyDetail = Party & {
  totals: { billedPaise: number; websitePaise: number; duePaise: number; refundPaise: number };
  records: PartyRecord[];
  /** Perhaps the same person: same phone, email or GSTIN. */
  lookalikes: PartyRow[];
};

export type Payment = {
  id: string;
  /** Negative when the money went back. */
  amountPaise: number;
  method: InvoicePaymentMethod;
  reference: string | null;
  paidOn: string;
  createdBy: string | null;
};
export type PaymentInput = { amountPaise: number; method: InvoicePaymentMethod; reference: string | null; paidOn: string; refund: boolean };

export type QuotationStatus = "draft" | "sent" | "expired" | "accepted" | "declined" | "invoiced";
export const QUOTATION_STATUS_LABEL: Record<QuotationStatus, string> = {
  draft: "Draft",
  sent: "Sent",
  expired: "Expired",
  accepted: "Accepted",
  declined: "Declined",
  invoiced: "Invoice made",
};
/** What can be done to a quotation's status: mark it sent, record the customer's answer, or take that answer back. */
export type QuotationAction = "sent" | "accepted" | "declined" | "reopen";

export type QuotationVersionRow = {
  revision: number;
  number: string;
  status: QuotationStatus;
  totalPaise: number;
  replacedAt: string;
  replacedBy: string | null;
};

export type QuotationRow = {
  id: string;
  number: string;
  status: QuotationStatus;
  customer: InvoiceBuyer;
  totalPaise: number;
  createdAt: string;
  validUntil: string | null;
  /** 0 for the first version; QUO-0001-R1 is 1. */
  revision: number;
  sentAt: string | null;
  /** When the customer accepted or declined it. */
  decidedAt: string | null;
};

export type QuotationDetail = QuotationRow & {
  customerId: string | null;
  /** The CRM lead it was made for. */
  lead: { id: string; referenceId: string } | null;
  items: {
    id: string;
    productName: string;
    variantName: string;
    quantity: number;
    unit: string | null;
    pricePaise: number;
    gstPercent: number;
    taxablePaise: number;
    gstPaise: number;
    /** After this line's share of the discount. */
    totalPaise: number;
    /** The line at its own price, before the discount: what is shown. */
    beforeDiscount: LineAmounts;
    /** Typed on the quotation, not an item from the list: `productName` is its description, `variantName` its detail. */
    typed: boolean;
    /** Typed lines: whether `pricePaise` includes GST. */
    priceIncludesGst: boolean;
    /** The item as it is now; null once deleted (and for typed lines). */
    current: { item: AccountsItem; variantId: string } | null;
  }[];
  discount: { type: "amount" | "percent"; value: number } | null;
  /** All lines before the discount. */
  subtotalPaise: number;
  discountPaise: number;
  taxablePaise: number;
  gstPaise: number;
  note: string | null;
  terms: string | null;
  invoice: { id: string; number: string } | null;
  createdBy: string | null;
  declineReason: string | null;
  /** Earlier versions, oldest first. */
  versions: QuotationVersionRow[];
};

/** An earlier version of a quotation, read-only. */
export type QuotationSnapshot = Omit<QuotationDetail, "versions" | "items"> & {
  items: Omit<QuotationDetail["items"][number], "current">[];
};

export type QuotationInput = {
  customerId: string | null;
  saveCustomer: boolean;
  customer: InvoiceBuyer;
  items: SaleItemInput[];
  discount: { type: "amount" | "percent"; value: number } | null;
  validUntil: string | null;
  note: string | null;
  terms: string | null;
  /** New quotations only: the CRM lead it is for. */
  leadId?: string | null;
};

export type ExpenseInput = {
  category: string;
  amountPaise: number;
  gstPaise: number;
  spentOn: string;
  method: InvoicePaymentMethod;
  paidTo: string | null;
  reference: string | null;
  note: string | null;
};
export type Expense = ExpenseInput & { id: string; createdBy: string | null };

/** The same list as the server's. */
export const EXPENSE_CATEGORIES: { value: string; label: string }[] = [
  { value: "rent", label: "Rent" },
  { value: "salary", label: "Salaries" },
  { value: "electricity", label: "Electricity and water" },
  { value: "internet", label: "Phone and internet" },
  { value: "transport", label: "Transport and fuel" },
  { value: "repairs", label: "Repairs" },
  { value: "marketing", label: "Advertising" },
  { value: "supplies", label: "Office supplies" },
  { value: "fees", label: "Bank charges and fees" },
  { value: "taxes", label: "Taxes and licences" },
  { value: "other", label: "Other" },
];
export const expenseCategoryLabel = (id: string) => EXPENSE_CATEGORIES.find((category) => category.value === id)?.label ?? "Other";

export type ReportChannel = { count: number; salesPaise: number; gstPaise: number };
export type AccountsReport = {
  from: string;
  to: string;
  hasShop: boolean;
  sales: { website: ReportChannel; pos: ReportChannel; accounts: ReportChannel; total: ReportChannel };
  unpaidInvoices: { count: number; duePaise: number };
  costPaise: number;
  /** Units sold without a cost price. */
  uncostedUnits: number;
  expenses: { totalPaise: number; byCategory: { category: string; amountPaise: number }[] };
  profitPaise: number;
  purchases: { count: number; costPaise: number };
  gst: { collectedPaise: number; onPurchasesPaise: number; onExpensesPaise: number; balancePaise: number };
};

export type DueRow = {
  partyId: string | null;
  name: string;
  phone: string | null;
  bills: number;
  oldest: string;
  duePaise: number;
  /** The part of it past its due date (customers only). */
  overduePaise: number;
};
export type AccountsDues = { customers: DueRow[]; suppliers: DueRow[]; customersPaise: number; suppliersPaise: number };

/** The parts of the report that can be downloaded on their own, in the order they appear. */
export const REPORT_PARTS = [
  { id: "sales", label: "Sales", file: "sales" },
  { id: "expenses", label: "Expenses and purchases", file: "expenses-and-purchases" },
  { id: "gst", label: "GST", file: "gst" },
  { id: "customers", label: "Who owes you", file: "who-owes-you" },
  { id: "suppliers", label: "Whom you owe", file: "whom-you-owe" },
] as const;
export type ReportPart = (typeof REPORT_PARTS)[number]["id"];

export function queryString(values: Record<string, string | number | undefined>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) if (value) params.set(key, String(value));
  return params.size > 0 ? `?${params}` : "";
}

/** Calls under one website's Accounts address; part of `accountsApi`. */
export function accountsBooksApi(base: string) {
  const people = (kind: PartyKind) => `${base}/people/${kind}s`;
  const party = (data: { party: Party }) => data.party;
  const quotation = (data: { quotation: QuotationDetail }) => data.quotation;
  const invoice = (data: { invoice: InvoiceDetail }) => data.invoice;
  return {
    parties: (kind: PartyKind, query: { search?: string; page?: number }) =>
      request<Page & { parties: PartyRow[] }>(`${people(kind)}${queryString(query)}`),
    party: (kind: PartyKind, id: string) => request<{ party: PartyDetail }>(`${people(kind)}/${id}`).then((data) => data.party),
    createParty: (kind: PartyKind, input: PartyInput) => request<{ party: Party }>(people(kind), { method: "POST", body: input }).then(party),
    updateParty: (kind: PartyKind, id: string, input: PartyInput) =>
      request<{ party: Party }>(`${people(kind)}/${id}`, { method: "PUT", body: input }).then(party),
    removeParty: (kind: PartyKind, id: string) => request<void>(`${people(kind)}/${id}`, { method: "DELETE" }),
    lookalikes: (kind: PartyKind, details: { phone: string | null; email: string | null; gstin: string | null }) =>
      request<{ parties: PartyRow[] }>(`${people(kind)}/lookalikes`, { method: "POST", body: details }).then((data) => data.parties),
    /** Joins `other` into the entry `id`; can't be undone. */
    mergeParty: (kind: PartyKind, id: string, other: { partyId: string } | { shopCustomerId: string }) =>
      request<{ party: Party }>(`${people(kind)}/${id}/merge`, { method: "POST", body: other }).then(party),
    /** The saved entry of a website customer, made the first time. */
    websiteCustomer: (shopCustomerId: string) =>
      request<{ party: Party }>(`${base}/website-customers/${shopCustomerId}`, { method: "POST" }).then(party),

    payInvoice: (id: string, input: PaymentInput) =>
      request<{ invoice: InvoiceDetail }>(`${base}/invoices/${id}/payments`, { method: "POST", body: input }).then(invoice),
    removeInvoicePayment: (id: string, paymentId: string) =>
      request<{ invoice: InvoiceDetail }>(`${base}/invoices/${id}/payments/${paymentId}`, { method: "DELETE" }).then(invoice),
    payPurchase: (id: string, input: PaymentInput) =>
      request<{ purchase: PurchaseDetail }>(`${base}/purchases/${id}/payments`, { method: "POST", body: input }).then((data) => data.purchase),
    removePurchasePayment: (id: string, paymentId: string) =>
      request<{ purchase: PurchaseDetail }>(`${base}/purchases/${id}/payments/${paymentId}`, { method: "DELETE" }).then((data) => data.purchase),

    quotations: (query: { search?: string; status?: QuotationStatus; page?: number }) =>
      request<Page & { quotations: QuotationRow[] }>(`${base}/quotations${queryString(query)}`),
    quotation: (id: string) => request<{ quotation: QuotationDetail }>(`${base}/quotations/${id}`).then(quotation),
    createQuotation: (input: QuotationInput) =>
      request<{ quotation: QuotationDetail }>(`${base}/quotations`, { method: "POST", body: input }).then(quotation),
    updateQuotation: (id: string, input: QuotationInput) =>
      request<{ quotation: QuotationDetail }>(`${base}/quotations/${id}`, { method: "PUT", body: input }).then(quotation),
    /** A new quotation (null) or changes to one, as it will print; nothing is saved. */
    previewQuotation: (id: string | null, input: QuotationInput) =>
      requestBlob(`${base}/quotations/${id ? `${id}/` : ""}preview`, { method: "POST", body: input }).then((blob) => blob.text()),
    quotationStatus: (id: string, action: QuotationAction, reason: string | null = null) =>
      request<{ quotation: QuotationDetail }>(`${base}/quotations/${id}/status`, { method: "PUT", body: { action, reason } }).then(quotation),
    quotationVersion: (id: string, revision: number) =>
      request<{ quotation: QuotationSnapshot }>(`${base}/quotations/${id}/versions/${revision}`).then((data) => data.quotation),
    quotationVersionHtml: (id: string, revision: number) =>
      requestBlob(`${base}/quotations/${id}/versions/${revision}/print`).then((blob) => blob.text()),
    quotationVersionPdf: (id: string, revision: number) => requestBlob(`${base}/quotations/${id}/versions/${revision}/pdf`),
    invoiceQuotation: (id: string, payment: NewBillPayment | null) =>
      request<{ invoice: InvoiceDetail }>(`${base}/quotations/${id}/invoice`, { method: "POST", body: { payment } }).then(invoice),
    quotationHtml: (id: string) => requestBlob(`${base}/quotations/${id}/print`).then((blob) => blob.text()),
    quotationPdf: (id: string) => requestBlob(`${base}/quotations/${id}/pdf`),
    emailQuotation: (id: string, to: string | null) =>
      request<{ to: string }>(`${base}/quotations/${id}/email`, { method: "POST", body: { to } }),

    expenses: (query: { search?: string; category?: string; from?: string; to?: string; page?: number }) =>
      request<Page & { expenses: Expense[]; sumPaise: number }>(`${base}/expenses${queryString(query)}`),
    createExpense: (input: ExpenseInput) => request<{ expense: Expense }>(`${base}/expenses`, { method: "POST", body: input }).then((data) => data.expense),
    updateExpense: (id: string, input: ExpenseInput) =>
      request<{ expense: Expense }>(`${base}/expenses/${id}`, { method: "PUT", body: input }).then((data) => data.expense),
    removeExpense: (id: string) => request<void>(`${base}/expenses/${id}`, { method: "DELETE" }),

    report: (range: { from: string; to: string }) =>
      request<{ report: AccountsReport }>(`${base}/report${queryString(range)}`).then((data) => data.report),
    dues: () => request<{ dues: AccountsDues }>(`${base}/report/dues`).then((data) => data.dues),
    /** `parts` left out: every part of the report. */
    reportFile: (range: { from: string; to: string }, format: "pdf" | "csv", parts?: ReportPart[]) =>
      requestBlob(`${base}/report/file/${format}${queryString({ ...range, parts: parts?.join(",") })}`),
  };
}
