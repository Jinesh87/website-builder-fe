import { accountsBooksApi, queryString, type Payment } from "./accounts-books.ts";
import { request, requestBlob } from "./http.ts";

export type PaymentDetails = {
  accountName: string | null;
  bankName: string | null;
  accountNumber: string | null;
  ifsc: string | null;
  branch: string | null;
  upiId: string | null;
};

export type AccountsSettings = {
  invoicePrefix: string;
  nextInvoiceNumber: number;
  /** How the next invoice will be numbered, e.g. INV-A0001. */
  nextInvoiceLabel: string;
  /** Items with this many units or fewer are low on stock. */
  lowStockAt: number;
  /** Days a new invoice gives to pay; 0 is due on receipt. */
  paymentTermsDays: number;
  /** Terms a new invoice or quotation starts with. */
  invoiceTerms: string | null;
  quotationTerms: string | null;
  /** How customers can pay, printed on invoices with money due. */
  payment: PaymentDetails;
  business: {
    businessName: string | null;
    gstin: string | null;
    address: string | null;
    contactPhone: string | null;
    contactEmail: string | null;
  };
  defaultGstPercent: number;
  defaultPriceIncludesGst: boolean;
  /** The website's shop is on, so products can be shown there. */
  shopOn: boolean;
};

export type ItemType = "product" | "service";

export type AccountsItemVariant = {
  id: string;
  name: string;
  sku: string | null;
  barcode: string | null;
  pricePaise: number;
  /** What the customer pays per unit, GST included. */
  payablePaise: number;
  costPaise: number | null;
  quantity: number;
};

export type AccountsItem = {
  id: string;
  type: ItemType;
  name: string;
  /** What it is counted in on bills: pcs, kg, hour…; null = none. */
  unit: string | null;
  description: string | null;
  gstPercent: number;
  priceIncludesGst: boolean;
  listed: boolean;
  variants: AccountsItemVariant[];
};

type Page = { page: number; pageSize: number; total: number };
export type AccountsItemPage = Page & { items: AccountsItem[] };

type ItemVariantInput = { pricePaise: number; costPaise: number | null; sku: string | null; barcode: string | null };
type ItemBaseInput = { name: string; description: string | null; unit: string | null; gstPercent: number; priceIncludesGst: boolean; listed: boolean };
export type ItemCreateInput = ItemBaseInput & ItemVariantInput & { type: ItemType; openingStock: number };
export type ItemUpdateInput = ItemBaseInput & { variants: (ItemVariantInput & { id: string })[] };

export type InvoiceStatus = "paid" | "partial" | "unpaid" | "cancelled";
/** "unpaid" finds partly paid invoices too. */
export type InvoiceFilter = "paid" | "unpaid" | "overdue" | "cancelled";
export type InvoicePaymentMethod = "cash" | "upi" | "card" | "bank";
/** Money handed over with a new bill; null amount = all of it. */
export type NewBillPayment = { method: InvoicePaymentMethod; reference: string | null; amountPaise: number | null };

export type InvoiceBuyer = { name: string; phone: string | null; email: string | null; gstin: string | null; address: string | null };

export type InvoiceRow = {
  id: string;
  number: string;
  status: InvoiceStatus;
  customer: InvoiceBuyer;
  totalPaise: number;
  /** Still to be paid. Negative on a cancelled invoice whose money hasn't been given back. */
  duePaise: number;
  createdAt: string;
  /** The day payment is due, YYYY-MM-DD; null on invoices made before due dates. */
  dueOn: string | null;
  /** Something is still due after that day. */
  overdue: boolean;
};

/** One line of a saved invoice or quotation, before or after a discount. */
export type LineAmounts = { taxablePaise: number; gstPaise: number; totalPaise: number };

export type InvoiceDetail = InvoiceRow & {
  items: {
    id: string;
    productName: string;
    variantName: string;
    quantity: number;
    unit: string | null;
    gstPercent: number;
    taxablePaise: number;
    gstPaise: number;
    /** After this line's share of the discount. */
    totalPaise: number;
    /** The line at its own price, before the discount: what is shown. */
    beforeDiscount: LineAmounts;
    /** The price per unit as it was typed, before the discount; with GST or before it, as `priceIncludesGst` says. */
    pricePaise: number;
    priceIncludesGst: boolean;
    /** Not from the item list: typed on the invoice, or its item has been deleted since. */
    typed: boolean;
    /** The item it is in the list now, for editing; null for typed lines or when it is gone. */
    current: { item: AccountsItem; variantId: string } | null;
  }[];
  /** All lines before the discount. */
  subtotalPaise: number;
  /** Already taken off the lines' taxable value and GST. */
  discountPaise: number;
  /** The discount as it was given, for editing. */
  discount: { type: "amount" | "percent"; value: number } | null;
  taxablePaise: number;
  gstPaise: number;
  customerId: string | null;
  payments: Payment[];
  quotation: { id: string; number: string } | null;
  note: string | null;
  terms: string | null;
  cancelReason: string | null;
  createdBy: string | null;
  /** Earlier versions, kept each time it was edited; oldest first. */
  versions: InvoiceVersionRow[];
};

export type InvoiceVersionRow = { version: number; totalPaise: number; replacedAt: string; replacedBy: string | null };

/** An earlier version of an invoice, read-only. */
export type InvoiceSnapshot = Omit<InvoiceDetail, "payments" | "versions" | "items"> & {
  items: Omit<InvoiceDetail["items"][number], "current">[];
};

export type InvoicePage = Page & { invoices: InvoiceRow[]; unpaid: { count: number; duePaise: number } };

/** A line of a new invoice or quotation: an item from the list (`pricePaise` replaces its own price on this bill only), or a line typed on the bill. */
export type SaleItemInput =
  | { variantId: string; quantity: number; unit: string | null; pricePaise: number | null }
  | { description: string; detail: string | null; quantity: number; unit: string | null; pricePaise: number; gstPercent: number; priceIncludesGst: boolean };

export type InvoiceCreateInput = {
  customerId: string | null;
  /** Without `customerId`: also keeps the details in the customer list. */
  saveCustomer: boolean;
  customer: InvoiceBuyer;
  items: SaleItemInput[];
  discount: { type: "amount" | "percent"; value: number } | null;
  note: string | null;
  payment: NewBillPayment | null;
  /** YYYY-MM-DD, or null for none. */
  dueOn: string | null;
  terms: string | null;
};

/** Changes to an invoice in force. Payments are recorded on their own. */
export type InvoiceUpdateInput = Omit<InvoiceCreateInput, "payment">;

/** "unknown": saved before payments were recorded. "refund": the supplier owes money back. */
export type PurchaseStatus = "unknown" | "paid" | "partial" | "unpaid" | "refund";

export type PurchaseRow = {
  id: string;
  number: string;
  supplierName: string;
  billNumber: string | null;
  /** YYYY-MM-DD */
  purchasedOn: string;
  /** Units kept (bought less returned). */
  units: number;
  totalPaise: number;
  returnedPaise: number;
  status: PurchaseStatus;
  /** Still to be paid. Negative when the supplier owes money back. */
  duePaise: number;
};

export type PurchaseItem = {
  id: string;
  productName: string;
  variantName: string;
  quantity: number;
  returnedQuantity: number;
  unitCostPaise: number;
  gstPercent: number;
  totalPaise: number;
};

export type PurchaseDetail = PurchaseRow & {
  supplierId: string | null;
  payments: Payment[];
  supplierPhone: string | null;
  supplierGstin: string | null;
  note: string | null;
  taxablePaise: number;
  gstPaise: number;
  createdBy: string | null;
  createdAt: string;
  items: PurchaseItem[];
};

export type PurchasePage = Page & { purchases: PurchaseRow[] };

export type PurchaseCreateInput = {
  supplierId: string | null;
  saveSupplier: boolean;
  payment: NewBillPayment | null;
  supplierName: string;
  supplierPhone: string | null;
  supplierGstin: string | null;
  billNumber: string | null;
  purchasedOn: string;
  note: string | null;
  items: { variantId: string; quantity: number; unitCostPaise: number; gstPercent: number }[];
  updateCosts: boolean;
};

export const INVOICE_STATUS_LABEL: Record<InvoiceStatus, string> = { paid: "Paid", partial: "Partly paid", unpaid: "Unpaid", cancelled: "Cancelled" };

export const PAYMENT_METHODS: { value: InvoicePaymentMethod; label: string }[] = [
  { value: "cash", label: "Cash" },
  { value: "upi", label: "UPI" },
  { value: "card", label: "Card" },
  { value: "bank", label: "Bank transfer" },
];

/** "Name", or "Name (Large)" for an item sold in options. */
export function itemLabel(item: { productName: string; variantName: string }): string {
  return !item.variantName || item.variantName === "Standard" ? item.productName : `${item.productName} (${item.variantName})`;
}

/** Accounts of one website, with or without a shop. */
export function accountsApi(websiteId: string) {
  const base = `/websites/${websiteId}/accounts`;
  const invoice = (data: { invoice: InvoiceDetail }) => data.invoice;
  const purchase = (data: { purchase: PurchaseDetail }) => data.purchase;
  return {
    websiteId,
    ...accountsBooksApi(base),
    settings: () => request<{ settings: AccountsSettings }>(`${base}/settings`).then((data) => data.settings),
    saveSettings: (
      patch: Partial<Pick<AccountsSettings, "invoicePrefix" | "nextInvoiceNumber" | "lowStockAt" | "paymentTermsDays" | "invoiceTerms" | "quotationTerms" | "payment">>,
    ) =>
      request<{ settings: AccountsSettings }>(`${base}/settings`, { method: "PATCH", body: patch }).then((data) => data.settings),

    items: (query: { search?: string; type?: ItemType; page?: number }) => request<AccountsItemPage>(`${base}/items${queryString(query)}`),
    createItem: (input: ItemCreateInput) =>
      request<{ item: AccountsItem }>(`${base}/items`, { method: "POST", body: input }).then((data) => data.item),
    updateItem: (id: string, input: ItemUpdateInput) =>
      request<{ item: AccountsItem }>(`${base}/items/${id}`, { method: "PUT", body: input }).then((data) => data.item),
    removeItem: (id: string) => request<void>(`${base}/items/${id}`, { method: "DELETE" }),

    invoices: (query: { search?: string; status?: InvoiceFilter; page?: number }) =>
      request<InvoicePage>(`${base}/invoices${queryString(query)}`),
    invoice: (id: string) => request<{ invoice: InvoiceDetail }>(`${base}/invoices/${id}`).then(invoice),
    previewInvoice: (input: InvoiceCreateInput) =>
      requestBlob(`${base}/invoices/preview`, { method: "POST", body: input }).then((blob) => blob.text()),
    previewInvoiceChange: (id: string, input: InvoiceUpdateInput) =>
      requestBlob(`${base}/invoices/${id}/preview`, { method: "POST", body: input }).then((blob) => blob.text()),
    invoiceVersion: (id: string, version: number) =>
      request<{ invoice: InvoiceSnapshot }>(`${base}/invoices/${id}/versions/${version}`).then((data) => data.invoice),
    createInvoice: (input: InvoiceCreateInput) =>
      request<{ invoice: InvoiceDetail }>(`${base}/invoices`, { method: "POST", body: input }).then(invoice),
    updateInvoice: (id: string, input: InvoiceUpdateInput) =>
      request<{ invoice: InvoiceDetail }>(`${base}/invoices/${id}`, { method: "PUT", body: input }).then(invoice),
    cancelInvoice: (id: string, reason: string | null) =>
      request<{ invoice: InvoiceDetail }>(`${base}/invoices/${id}/cancel`, { method: "POST", body: { reason } }).then(invoice),
    invoiceHtml: (id: string) => requestBlob(`${base}/invoices/${id}/print`).then((blob) => blob.text()),
    invoicePdf: (id: string) => requestBlob(`${base}/invoices/${id}/pdf`),
    emailInvoice: (id: string, to: string | null) =>
      request<{ to: string }>(`${base}/invoices/${id}/email`, { method: "POST", body: { to } }),

    purchases: (query: { search?: string; page?: number }) => request<PurchasePage>(`${base}/purchases${queryString(query)}`),
    purchase: (id: string) => request<{ purchase: PurchaseDetail }>(`${base}/purchases/${id}`).then(purchase),
    createPurchase: (input: PurchaseCreateInput) =>
      request<{ purchase: PurchaseDetail }>(`${base}/purchases`, { method: "POST", body: input }).then(purchase),
    returnPurchase: (id: string, input: { items: { itemId: string; quantity: number }[]; note: string | null }) =>
      request<{ purchase: PurchaseDetail }>(`${base}/purchases/${id}/returns`, { method: "POST", body: input }).then(purchase),
  };
}

export type AccountsApi = ReturnType<typeof accountsApi>;
