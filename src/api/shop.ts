import { request } from "./http.ts";
import type { ProductSeo } from "./shop-product-seo.ts";

/** Price on the live site for one product; null follows Shop settings. */
export type PriceMode = "show" | "request";

/** Same rule as the live site: the product's own choice ("" / null = follow the shop), else the shop's switch. */
export function pricesHidden(priceMode: PriceMode | "" | null | undefined, shopPriceRequest: boolean | null | undefined): boolean {
  return priceMode === "request" || (priceMode !== "show" && shopPriceRequest === true);
}

export type ShopCategory = {
  id: string;
  name: string;
  slug: string;
  productCount: number;
  /** Shelf heading on the site, e.g. "Fresh meat". */
  group?: string | null;
  /** Short line under the category tile, e.g. "8:00 AM". */
  note?: string | null;
  sortOrder?: number;
  imageMediaId?: string | null;
  imageUrl?: string | null;
  /** False: hidden from the live site (with its products). */
  visible?: boolean;
};

export type ShopCategoryInput = {
  name: string;
  group?: string | null;
  note?: string | null;
  sortOrder?: number;
  imageMediaId?: string | null;
  visible?: boolean;
};

export type ShopVariant = {
  id: string;
  name: string;
  sku: string | null;
  /** Printed barcode, scanned at the POS till. */
  barcode: string | null;
  pricePaise: number;
  /** Base (cost) price; null on products saved before base prices existed. */
  costPaise: number | null;
  sortOrder: number;
  quantity: number;
  images: ShopImage[];
};

/** One row of a product's details table, e.g. { label: "Metal", value: "18k gold" }. */
export type ProductDetail = { label: string; value: string };

export type ShopProduct = ProductSeo & {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  categoryId: string | null;
  categoryName: string;
  listed: boolean;
  /** Null = use the shop default GST percent. */
  gstPercent: number | null;
  /** Null = use the shop default include/add GST mode. */
  priceIncludesGst: boolean | null;
  returnsEnabled: boolean;
  /** False for course fees, workshop seats and the like: no address or delivery at checkout. */
  needsDelivery: boolean;
  /** Temple booking forms offer "every month" (donations also "every year") for it. */
  repeatBooking?: boolean;
  /** Price on the live site: "show", "request" (hidden, Request a price button) or null = the shop setting. */
  priceMode?: PriceMode | null;
  /** Details table on the product page (Jewellery Brand: metal, purity, gemstone…). */
  details?: ProductDetail[];
  /** Null = use the shop default return window. */
  returnDays: number | null;
  /** Veg / non-veg food mark. */
  diet?: "veg" | "nonveg" | null;
  optionSets: ShopOptionSet[];
  images: ShopImage[];
  variants: ShopVariant[];
  updatedAt: string;
};

export type ShopOption = {
  name: string;
  values: string[];
  /** When on, each value is its own card on the shop page. */
  listOnShop?: boolean;
  /** Photos shared by every variant that has this value. */
  images?: { value: string; images: { mediaId: string; alt: string; url?: string }[] }[];
};

export type ShopOptionSet = {
  pricePaise: number;
  /** Null on products saved before base prices existed. */
  costPaise: number | null;
  options: ShopOption[];
  overrides?: { key: string; pricePaise: number }[];
  costOverrides?: { key: string; costPaise: number }[];
  skus?: { key: string; sku: string }[];
  barcodes?: { key: string; barcode: string }[];
  images?: { key: string; images: ShopImage[] }[];
};

export type ShopImage = {
  mediaId: string;
  url: string;
  alt: string;
};

export type ShopProductInput = Partial<ProductSeo> & {
  name: string;
  description?: string;
  categoryId?: string | null;
  listed?: boolean;
  /** Null = use the shop default. */
  gstPercent?: number | null;
  /** Null = use the shop default. */
  priceIncludesGst?: boolean | null;
  returnsEnabled?: boolean;
  needsDelivery?: boolean;
  repeatBooking?: boolean;
  priceMode?: PriceMode | null;
  details?: ProductDetail[];
  returnDays?: number | null;
  diet?: "veg" | "nonveg" | null;
  optionSets: {
    pricePaise: number;
    /** Base (cost) price per unit; required, never shown to customers. */
    costPaise: number;
    options: ShopOption[];
    overrides?: { key: string; pricePaise: number }[];
    costOverrides?: { key: string; costPaise: number }[];
    skus?: { key: string; sku: string }[];
    barcodes?: { key: string; barcode: string }[];
    images?: { key: string; images: { mediaId: string; alt?: string }[] }[];
  }[];
  images?: { mediaId: string; alt?: string }[];
};

export type ShopRazorpayConnection = {
  accountId: string | null;
  mode: "test" | "live";
  connectedAt: string | null;
};

export type ShopPaymentConfig = {
  /** Connected through Razorpay, or API keys saved. */
  configured: boolean;
  /** "Connect with Razorpay" is offered (the platform's partner app is set up). */
  connectAvailable: boolean;
  /** Set while connected; used instead of the API keys. */
  connection: ShopRazorpayConnection | null;
  mode: "test" | "live" | null;
  razorpayKeyId: string | null;
  razorpayKeySecretMasked: string | null;
  webhookConfigured: boolean;
  /** Razorpay QR Codes for the POS till: "unknown" until Razorpay has been asked. */
  qrCodes: "enabled" | "disabled" | "unknown";
  qrCheckedAt: string | null;
  webhookUrl: string;
  siteUrl: string;
  updatedAt: string | null;
};

export type ShopPaymentInput = {
  razorpayKeyId: string;
  razorpayKeySecret?: string;
  razorpayWebhookSecret?: string;
};

export type ShopOrderEmailStatus =
  | "paid"
  | "processing"
  | "shipped"
  | "delivered"
  | "failed"
  | "cancelled"
  | "returned";

export type ShopOrderEmailLayout = "classic" | "bold" | "minimal" | "banner" | "postcard";

export type ShopOrderEmailLayoutOption = {
  id: ShopOrderEmailLayout;
  label: string;
  description: string;
  defaultAccent: string;
};

export type ShopInvoiceLayout = "classic" | "minimal" | "bold" | "modern";

export type ShopInvoiceLayoutOption = {
  id: ShopInvoiceLayout;
  label: string;
  description: string;
};

export type ShopInvoiceDesign = {
  layout: ShopInvoiceLayout;
  showLogo: boolean;
  logoMediaId: string | null;
  logoUrl: string | null;
  websiteLogoUrl: string | null;
};

export type ShopInvoiceDesignInput = {
  layout: ShopInvoiceLayout;
  showLogo: boolean;
  logoMediaId?: string | null;
};

export type ShopOrderEmailDesign = {
  layout: ShopOrderEmailLayout;
  accentColor: string;
  showLogo: boolean;
  logoMediaId: string | null;
  logoUrl: string | null;
  websiteLogoUrl: string | null;
};

export type ShopOrderEmailDesignInput = {
  layout: ShopOrderEmailLayout;
  accentColor: string;
  showLogo: boolean;
  logoMediaId?: string | null;
};

export type ShopOrderEmailTemplate = {
  status: ShopOrderEmailStatus;
  statusLabel: string;
  enabled: boolean;
  subject: string;
  heading: string;
  message: string;
  isDefault: boolean;
  updatedAt: string | null;
};

export type ShopOrderEmailTemplateInput = {
  enabled: boolean;
  subject: string;
  heading: string;
  message: string;
};

export type InventoryItem = {
  variantId: string;
  productId: string;
  productName: string;
  categoryName: string;
  variantName: string;
  options: { name: string; value: string }[];
  pricePaise: number;
  quantity: number;
  returnedOrderCount: number;
};

export type InventoryMovement = {
  id: string;
  productName: string;
  variantName: string;
  delta: number;
  quantityAfter: number;
  note: string | null;
  actorName: string | null;
  createdAt: string;
};

export type InventoryPage = {
  items: InventoryItem[];
  page: number;
  pageSize: number;
  total: number;
};

export type InventoryLogPage = {
  movements: InventoryMovement[];
  page: number;
  pageSize: number;
  total: number;
};

export type ShopCustomerStatus = "ACTIVE" | "PENDING_VERIFICATION" | "SUSPENDED";

export type ShopCustomer = {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  status: ShopCustomerStatus;
  isGuest: boolean;
  emailVerifiedAt: string | null;
  lastSignedInAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ShopCustomerPage = {
  customers: ShopCustomer[];
  page: number;
  pageSize: number;
  total: number;
};

export type ShopOrderStatus =
  | "pending"
  | "paid"
  | "processing"
  | "shipped"
  | "delivered"
  | "failed"
  | "cancelled"
  | "returned";

export type ShopRefundStatus = "none" | "pending" | "processed" | "failed";

export type ProductReturnedOrder = {
  id: string;
  number: string;
  status: "returned";
  refundStatus: ShopRefundStatus;
  totalPaise: number;
  returnReason: string | null;
  customerName: string;
  customerEmail: string;
  returnedAt: string;
  createdAt: string;
  items: {
    id: string;
    productName: string;
    variantName: string;
    quantity: number;
    unitPricePaise: number;
    lineTotalPaise: number;
  }[];
};

export type ProductReturnedOrders = {
  productId: string;
  productName: string;
  orders: ProductReturnedOrder[];
};

export type ShopOrderItem = {
  id: string;
  productName: string;
  variantName: string;
  unitPricePaise: number;
  quantity: number;
  lineTotalPaise: number;
  /** Buyer's note on the line, e.g. pooja booking details (devotee name, star, date). */
  note?: string;
};

export type ShopOrderTimelineEvent = {
  id: string;
  status: string;
  actorType: string;
  note: string | null;
  createdAt: string;
};

export type ShopOrderShippingAddress = {
  label: string | null;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

export type ShopOrder = {
  id: string;
  number: string;
  status: ShopOrderStatus;
  refundStatus: ShopRefundStatus;
  totalPaise: number;
  currency: "INR";
  couponId: string | null;
  couponCode: string | null;
  listAmountPaise: number | null;
  discountPaise: number | null;
  /** Loyalty points used and what they took off (inside totalPaise), and what the order earns on delivery. */
  pointsUsed: number;
  pointsDiscountPaise: number;
  pointsEarned: number;
  /** Gift card that paid part of the order (already taken off totalPaise). */
  giftCardCode: string | null;
  giftCardPaise: number;
  /** Delivery charge inside totalPaise (0 = free or none). */
  deliveryPaise: number;
  deliveryLabel: string | null;
  /** The shop account, or a POS walk-in (`walkIn`, no id, email/phone only if the cashier typed them). */
  customer: {
    id: string | null;
    fullName: string;
    email: string | null;
    phone: string | null;
    isGuest: boolean;
    walkIn: boolean;
  };
  /** Online checkout or the in-store till. */
  channel: "online" | "pos" | "accounts";
  /** Accounts invoices: the printed number, e.g. INV-A0001. */
  invoiceNumber: string | null;
  /** Online order placed as Cash on Delivery; paid once paidAt is set (when delivered). */
  cashOnDelivery?: boolean;
  /** Delivery slot the shopper picked, e.g. "Today, 1:00 PM". */
  deliverySlot?: { start: string; label: string } | null;
  pos: {
    paymentMethod: "cash" | "upi" | "card" | "razorpay_qr" | null;
    cashReceivedPaise: number | null;
    changePaise: number | null;
    paymentReference: string | null;
  } | null;
  items: ShopOrderItem[];
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  razorpayRefundId: string | null;
  paidAt: string | null;
  /** Set while the order's items are taken out of stock; cancelling puts them back. */
  stockDeductedAt: string | null;
  refundedAt: string | null;
  failureReason: string | null;
  cancelReason: string | null;
  returnReason: string | null;
  shippingAddress: ShopOrderShippingAddress | null;
  timeline: ShopOrderTimelineEvent[];
  createdAt: string;
  updatedAt: string;
};

export type ShopPaymentLogCategory = "payments" | "refunds" | "problems";

export type ShopPaymentLogKind = "order_created" | "payment_verified" | "payment_captured" | "refund" | "webhook";

/** One Razorpay call or webhook for the shop (Shop → Razorpay logs). */
export type ShopPaymentLog = {
  id: string;
  kind: ShopPaymentLogKind;
  success: boolean;
  orderId: string | null;
  orderNumber: number | null;
  amountPaise: number | null;
  razorpayRef: string | null;
  message: string | null;
  createdAt: string;
};

export type ShopPaymentLogPage = {
  logs: ShopPaymentLog[];
  page: number;
  pageSize: number;
  total: number;
};

/** Returned orders: `awaiting` = waiting for the store's refund (or the refund failed). */
export type ShopReturnFilter = "all" | "awaiting" | "in-progress" | "refunded";

export type ShopReturnPage = ShopOrderPage & {
  counts: { awaiting: number; inProgress: number; refunded: number };
};

export type ShopOrderPage = {
  orders: ShopOrder[];
  page: number;
  pageSize: number;
  total: number;
};

export type ShopProductQuery = {
  search?: string;
  categoryId?: string;
  /** Only these products, e.g. the featured products already chosen in the editor (up to 50). */
  ids?: string[];
  page?: number;
  pageSize?: number;
};

export type ShopProductPage = {
  products: ShopProduct[];
  page: number;
  pageSize: number;
  total: number;
};

export type ShopCouponDiscountType = "PERCENT" | "FIXED_PAISE";

export type ShopCoupon = {
  id: string;
  code: string;
  discountType: ShopCouponDiscountType;
  discountValue: number;
  scope: "cart" | "product";
  productId: string | null;
  productName: string | null;
  variantId: string | null;
  variantName: string | null;
  expiresAt: string | null;
  maxUses: number | null;
  usedCount: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CreateShopCouponInput = {
  code: string;
  discountType: ShopCouponDiscountType;
  discountValue: number;
  productId?: string | null;
  variantId?: string | null;
  expiresAt?: string | null;
  maxUses?: number | null;
};

export type UpdateShopCouponInput = {
  discountType?: ShopCouponDiscountType;
  discountValue?: number;
  productId?: string | null;
  variantId?: string | null;
  expiresAt?: string | null;
  maxUses?: number | null;
  active?: boolean;
};

export type ShopCouponRedemption = {
  id: string;
  listAmountPaise: number;
  discountPaise: number;
  finalAmountPaise: number;
  createdAt: string;
  order: {
    id: string;
    number: string;
    status: string;
  };
  customer: {
    id: string;
    fullName: string;
    email: string;
    isGuest: boolean;
  };
};

function productQuery(params: ShopProductQuery): string {
  const query = new URLSearchParams();
  if (params.search) query.set("search", params.search);
  if (params.categoryId) query.set("categoryId", params.categoryId);
  if (params.ids?.length) query.set("ids", params.ids.join(","));
  if (params.page) query.set("page", String(params.page));
  if (params.pageSize) query.set("pageSize", String(params.pageSize));
  const text = query.toString();
  return text ? `?${text}` : "";
}

function base(websiteId: string): string {
  return `/websites/${websiteId}/shop`;
}

/** Poojas the temple template's Home page shows. */
export const HOME_PRODUCTS_MAX = 4;
export type HomeProduct = { id: string; name: string; categoryName: string; picked: boolean };

export const shopApi = {
  categories: (websiteId: string) =>
    request<{ categories: ShopCategory[] }>(`${base(websiteId)}/categories`).then((data) => data.categories),

  createCategory: (websiteId: string, name: string) =>
    request<{ category: ShopCategory }>(`${base(websiteId)}/categories`, { method: "POST", body: { name } }).then(
      (data) => data.category,
    ),

  updateCategory: (websiteId: string, categoryId: string, input: ShopCategoryInput) =>
    request<{ category: ShopCategory }>(`${base(websiteId)}/categories/${categoryId}`, {
      method: "PATCH",
      body: input,
    }).then((data) => data.category),

  /** Show or hide every category in a group (e.g. "Fresh meat"). */
  setCategoryGroupVisibility: (websiteId: string, group: string, visible: boolean) =>
    request<{ updated: number }>(`${base(websiteId)}/category-groups/visibility`, {
      method: "PATCH",
      body: { group, visible },
    }),

  /** `withProducts`: delete the category's products too (after the owner confirms). */
  deleteCategory: (websiteId: string, categoryId: string, withProducts = false) =>
    request<void>(`${base(websiteId)}/categories/${categoryId}${withProducts ? "?withProducts=true" : ""}`, { method: "DELETE" }),

  /** Every pooja on the site; `picked` ones are chosen for the Home page, in order. */
  homeProducts: (websiteId: string) =>
    request<{ products: HomeProduct[] }>(`${base(websiteId)}/home-products`).then((data) => data.products),

  saveHomeProducts: (websiteId: string, productIds: string[]) =>
    request<{ products: HomeProduct[] }>(`${base(websiteId)}/home-products`, { method: "PUT", body: { productIds } }).then((data) => data.products),

  products: (websiteId: string, params: ShopProductQuery = {}) =>
    request<ShopProductPage>(`${base(websiteId)}/products${productQuery(params)}`),

  createProduct: (websiteId: string, input: ShopProductInput) =>
    request<{ product: ShopProduct }>(`${base(websiteId)}/products`, { method: "POST", body: input }).then((data) => data.product),

  updateProduct: (websiteId: string, productId: string, input: ShopProductInput) =>
    request<{ product: ShopProduct }>(`${base(websiteId)}/products/${productId}`, { method: "PATCH", body: input }).then(
      (data) => data.product,
    ),

  deleteProduct: (websiteId: string, productId: string) =>
    request<void>(`${base(websiteId)}/products/${productId}`, { method: "DELETE" }),

  paymentConfig: (websiteId: string) =>
    request<{ config: ShopPaymentConfig }>(`${base(websiteId)}/payments`).then((data) => data.config),

  updatePaymentConfig: (websiteId: string, input: ShopPaymentInput) =>
    request<{ config: ShopPaymentConfig }>(`${base(websiteId)}/payments`, { method: "PUT", body: input }).then((data) => data.config),

  /** One page of variants, matching `search` in product, variant, category, SKU or barcode. */
  inventory: (websiteId: string, params: { search?: string; page?: number; pageSize?: number; maxQuantity?: number } = {}) => {
    const query = new URLSearchParams({ page: String(params.page ?? 1), pageSize: String(params.pageSize ?? 50) });
    if (params.maxQuantity !== undefined) query.set("maxQuantity", String(params.maxQuantity));
    if (params.search) query.set("search", params.search);
    return request<InventoryPage>(`${base(websiteId)}/inventory?${query}`);
  },

  addInventory: (websiteId: string, variantId: string, quantity: number, note?: string) =>
    request<{ item: InventoryItem }>(`${base(websiteId)}/inventory/${variantId}`, {
      method: "PATCH",
      body: { quantity, note },
    }).then((data) => data.item),

  inventoryLog: (websiteId: string, search = "", page = 1) => {
    const query = new URLSearchParams({ page: String(page) });
    if (search) query.set("search", search);
    return request<InventoryLogPage>(`${base(websiteId)}/inventory/log?${query}`);
  },

  productReturns: (websiteId: string, productId: string) =>
    request<ProductReturnedOrders>(`${base(websiteId)}/inventory/returns/${productId}`),

  /** Razorpay page to send the owner to; `returnTo` is the app path to come back to. */
  connectRazorpay: (websiteId: string, returnTo: string) =>
    request<{ url: string }>(`${base(websiteId)}/payments/razorpay/connect`, { method: "POST", body: { returnTo } }).then(
      (data) => data.url,
    ),

  disconnectRazorpay: (websiteId: string) =>
    request<{ config: ShopPaymentConfig }>(`${base(websiteId)}/payments/razorpay/connect`, { method: "DELETE" }).then(
      (data) => data.config,
    ),

  /** Asks Razorpay again whether QR codes work for the shop's account. */
  checkRazorpayQrCodes: (websiteId: string) =>
    request<{ config: ShopPaymentConfig }>(`${base(websiteId)}/payments/razorpay/qr-check`, { method: "POST" }).then(
      (data) => data.config,
    ),

  revealPaymentSecrets: (websiteId: string) =>
    request<{ secrets: { razorpayKeySecret: string | null; razorpayWebhookSecret: string | null } }>(
      `${base(websiteId)}/payments/secrets`,
    ).then((data) => data.secrets),

  customers: (websiteId: string, params: { search?: string; page?: number } = {}) => {
    const query = new URLSearchParams();
    if (params.search) query.set("search", params.search);
    if (params.page) query.set("page", String(params.page));
    const text = query.toString();
    return request<ShopCustomerPage>(`${base(websiteId)}/customers${text ? `?${text}` : ""}`);
  },

  customer: (websiteId: string, customerId: string) =>
    request<{ customer: ShopCustomer }>(`${base(websiteId)}/customers/${customerId}`).then((data) => data.customer),

  orders: (
    websiteId: string,
    params: {
      search?: string;
      status?: ShopOrderStatus;
      channel?: ShopOrder["channel"];
      /** YYYY-MM-DD: orders placed that day (India time). */
      date?: string;
      /** YYYY-MM-DD: orders placed from `from` through `to` (India time, inclusive). */
      from?: string;
      to?: string;
      page?: number;
    } = {},
  ) => {
    const query = new URLSearchParams();
    if (params.search) query.set("search", params.search);
    if (params.channel) query.set("channel", params.channel);
    if (params.date) query.set("date", params.date);
    if (params.from) query.set("from", params.from);
    if (params.to) query.set("to", params.to);
    if (params.status) query.set("status", params.status);
    if (params.page) query.set("page", String(params.page));
    const text = query.toString();
    return request<ShopOrderPage>(`${base(websiteId)}/orders${text ? `?${text}` : ""}`);
  },

  order: (websiteId: string, orderId: string) =>
    request<{ order: ShopOrder }>(`${base(websiteId)}/orders/${orderId}`).then((data) => data.order),

  updateOrderStatus: (websiteId: string, orderId: string, status: ShopOrderStatus) =>
    request<{ order: ShopOrder }>(`${base(websiteId)}/orders/${orderId}`, {
      method: "PATCH",
      body: { status },
    }).then((data) => data.order),

  returns: (websiteId: string, params: { filter?: ShopReturnFilter; search?: string; page?: number } = {}) => {
    const query = new URLSearchParams();
    if (params.filter && params.filter !== "all") query.set("filter", params.filter);
    if (params.search) query.set("search", params.search);
    if (params.page && params.page > 1) query.set("page", String(params.page));
    const text = query.toString();
    return request<ShopReturnPage>(`${base(websiteId)}/returns${text ? `?${text}` : ""}`);
  },

  paymentLogs: (
    websiteId: string,
    params: {
      view?: "owner" | "technical";
      category?: ShopPaymentLogCategory;
      kind?: ShopPaymentLogKind;
      result?: "success" | "failure";
      search?: string;
      page?: number;
    } = {},
  ) => {
    const query = new URLSearchParams();
    if (params.view === "technical") query.set("view", "technical");
    if (params.category) query.set("category", params.category);
    if (params.kind) query.set("kind", params.kind);
    if (params.result) query.set("result", params.result);
    if (params.search) query.set("search", params.search);
    if (params.page && params.page > 1) query.set("page", String(params.page));
    const text = query.toString();
    return request<ShopPaymentLogPage>(`${base(websiteId)}/payment-logs${text ? `?${text}` : ""}`);
  },

  returnsSummary: (websiteId: string) =>
    request<{ counts: ShopReturnPage["counts"] }>(`${base(websiteId)}/returns/summary`).then((data) => data.counts),

  /** Refunds a returned order through Razorpay (first refund, or a retry after a failure). */
  retryOrderRefund: (websiteId: string, orderId: string) =>
    request<{ order: ShopOrder }>(`${base(websiteId)}/orders/${orderId}/refund`, {
      method: "POST",
      body: {},
    }).then((data) => data.order),

  orderEmailTemplates: (websiteId: string) =>
    request<{
      templates: ShopOrderEmailTemplate[];
      design: ShopOrderEmailDesign;
      layouts: ShopOrderEmailLayoutOption[];
      placeholders: string[];
    }>(`${base(websiteId)}/order-emails`),

  updateOrderEmailDesign: (websiteId: string, input: ShopOrderEmailDesignInput) =>
    request<{ design: ShopOrderEmailDesign }>(`${base(websiteId)}/order-emails/design`, {
      method: "PUT",
      body: input,
    }).then((data) => data.design),

  updateOrderEmailTemplate: (websiteId: string, status: ShopOrderEmailStatus, input: ShopOrderEmailTemplateInput) =>
    request<{ template: ShopOrderEmailTemplate }>(`${base(websiteId)}/order-emails/${status}`, {
      method: "PUT",
      body: input,
    }).then((data) => data.template),

  resetOrderEmailTemplate: (websiteId: string, status: ShopOrderEmailStatus) =>
    request<{ template: ShopOrderEmailTemplate }>(`${base(websiteId)}/order-emails/${status}/reset`, {
      method: "POST",
    }).then((data) => data.template),

  invoiceTemplate: (websiteId: string) =>
    request<{
      design: ShopInvoiceDesign;
      layouts: ShopInvoiceLayoutOption[];
    }>(`${base(websiteId)}/invoice-template`),

  updateInvoiceTemplate: (websiteId: string, input: ShopInvoiceDesignInput) =>
    request<{ design: ShopInvoiceDesign }>(`${base(websiteId)}/invoice-template`, {
      method: "PUT",
      body: input,
    }).then((data) => data.design),

  coupons: (websiteId: string) =>
    request<{ coupons: ShopCoupon[] }>(`${base(websiteId)}/coupons`).then((data) => data.coupons),

  createCoupon: (websiteId: string, input: CreateShopCouponInput) =>
    request<{ coupon: ShopCoupon }>(`${base(websiteId)}/coupons`, { method: "POST", body: input }).then(
      (data) => data.coupon,
    ),

  updateCoupon: (websiteId: string, couponId: string, input: UpdateShopCouponInput) =>
    request<{ coupon: ShopCoupon }>(`${base(websiteId)}/coupons/${couponId}`, {
      method: "PATCH",
      body: input,
    }).then((data) => data.coupon),

  couponRedemptions: (websiteId: string, couponId: string) =>
    request<{ redemptions: ShopCouponRedemption[] }>(
      `${base(websiteId)}/coupons/${couponId}/redemptions`,
    ).then((data) => data.redemptions),
};
