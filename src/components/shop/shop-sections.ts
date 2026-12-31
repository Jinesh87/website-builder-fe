import type { StaffPermission } from "../../api/team.ts";

/** The views of the Shop page (`?section=`), in tab order. */
export type ShopSection =
  | "category"
  | "settings"
  | "products"
  | "customers"
  | "orders"
  | "returns"
  | "invoice-template"
  | "order-emails"
  | "inventory"
  | "inventory-log"
  | "stock-alerts"
  | "loyalty"
  | "gift-cards"
  | "coupons"
  | "offers"
  | "delivery"
  | "razorpay"
  | "razorpay-logs"
  | "whatsapp"
  | "temple-schedule"
  | "temple-festivals"
  | "temple-programmes"
  | "institute-courses"
  | "institute-workshops"
  | "school-admissions"
  | "school-visits"
  | "school-classes"
  | "school-downloads"
  | "school-news"
  | "school-letter"
  | "jewellery-collections"
  | "jewellery-portfolio";

type Tab = { id: ShopSection; label: string };

/** Client Shop page: the day-to-day views; the settings views are Shop → Settings in the sidebar. */
export const MAIN_SECTIONS: Tab[] = [
  { id: "category", label: "Category" },
  // Temple template sites only (see sectionShown).
  { id: "temple-schedule", label: "Temple schedule" },
  { id: "temple-festivals", label: "Festivals" },
  { id: "temple-programmes", label: "Community programmes" },
  // Institute template sites only.
  { id: "institute-courses", label: "Courses" },
  { id: "institute-workshops", label: "Workshops" },
  // School template sites only.
  { id: "school-admissions", label: "Admissions" },
  { id: "school-visits", label: "Campus visits" },
  { id: "school-classes", label: "Classes, seats & fees" },
  { id: "school-downloads", label: "Downloads" },
  { id: "school-news", label: "News & events" },
  { id: "school-letter", label: "Admission letter" },
  // Jewellery Brand template sites only.
  { id: "jewellery-collections", label: "Collections" },
  { id: "jewellery-portfolio", label: "Portfolio" },
  { id: "products", label: "Products" },
  { id: "customers", label: "Customers" },
  { id: "orders", label: "Orders" },
  { id: "returns", label: "Returns" },
  { id: "coupons", label: "Coupons" },
  { id: "offers", label: "Offers" },
  { id: "delivery", label: "Delivery" },
  { id: "inventory", label: "Inventory" },
  { id: "inventory-log", label: "Inventory log" },
  { id: "stock-alerts", label: "Stock alerts" },
  // While Loyalty points is on under Apps.
  { id: "loyalty", label: "Loyalty points" },
  // While Gift cards is on under Apps.
  { id: "gift-cards", label: "Gift cards" },
];

/** Client Shop page, Shop → Settings: their own tab row. */
export const SETTINGS_SECTIONS: Tab[] = [
  { id: "settings", label: "Shop settings" },
  { id: "invoice-template", label: "Invoice template" },
  { id: "order-emails", label: "Order emails" },
  { id: "razorpay", label: "Razorpay" },
  { id: "razorpay-logs", label: "Razorpay logs" },
  { id: "whatsapp", label: "WhatsApp" },
];

const tab = (id: ShopSection) =>
  [...MAIN_SECTIONS, ...SETTINGS_SECTIONS].find((t) => t.id === id)!;

/** Super Admin (website → Shop): every view in one row, in the original order. */
export const ALL_SECTIONS: Tab[] = (
  [
    "category",
    "settings",
    "temple-schedule",
    "temple-festivals",
    "temple-programmes",
    "institute-courses",
    "institute-workshops",
    "school-admissions",
    "school-visits",
    "school-classes",
    "school-downloads",
    "school-news",
    "school-letter",
    "jewellery-collections",
    "jewellery-portfolio",
    "products",
    "customers",
    "orders",
    "returns",
    "coupons",
    "offers",
    "delivery",
    "invoice-template",
    "order-emails",
    "inventory",
    "inventory-log",
    "stock-alerts",
    "loyalty",
    "gift-cards",
    "razorpay",
    "razorpay-logs",
    "whatsapp",
  ] as ShopSection[]
).map(tab);

export const SETTINGS_SECTION_IDS: string[] = SETTINGS_SECTIONS.map(
  (section) => section.id,
);
export const isSettingsSection = (id: string) =>
  SETTINGS_SECTION_IDS.includes(id);

export type SiteKind = { hasTempleSchedule: boolean; hasInstitute?: boolean; hasSchool?: boolean; hasJewellery?: boolean; loyaltyFeatureEnabled?: boolean; giftCardFeatureEnabled?: boolean; /** Set for staff: what they may do. */ staffMay?: (permission: StaffPermission) => boolean };

/** The views staff can be given, and what each needs. The other views are the owner's. */
const STAFF_SECTIONS: Partial<Record<string, StaffPermission>> = {
  category: "sales.view",
  products: "sales.view",
  customers: "sales.view",
  orders: "sales.view",
  returns: "sales.view",
  inventory: "sales.view",
  "inventory-log": "sales.view",
  coupons: "sales.offers",
  offers: "sales.offers",
};

/** School sites take fees and nothing else: no products, stock, delivery, returns or shop promotions. */
const NOT_FOR_SCHOOLS = new Set<string>(["category", "products", "returns", "coupons", "delivery", "inventory", "inventory-log", "stock-alerts", "loyalty", "gift-cards", "whatsapp"]);

/** School sites call orders fee payments and customers parents. */
const SCHOOL_LABELS: Record<string, string> = { orders: "Fee payments", customers: "Parents" };

export function sectionLabel(tab: Tab, site: SiteKind): string {
  return (site.hasSchool && SCHOOL_LABELS[tab.id]) || tab.label;
}

/** Temple sites also get Temple schedule, Festivals and Community programmes; institute sites Courses and Workshops;
 * jewellery sites Collections and Portfolio; school sites Admissions, Campus visits and the other school views. */
export function sectionShown(id: string, site: SiteKind) {
  if (site.staffMay) {
    const needs = STAFF_SECTIONS[id];
    if (!needs || !site.staffMay(needs)) return false;
  }
  if (site.hasSchool && NOT_FOR_SCHOOLS.has(id)) return false;
  if (id.startsWith("temple-")) return site.hasTempleSchedule;
  if (id.startsWith("institute-")) return Boolean(site.hasInstitute);
  if (id.startsWith("school-")) return Boolean(site.hasSchool);
  if (id.startsWith("jewellery-")) return Boolean(site.hasJewellery);
  if (id === "loyalty") return Boolean(site.loyaltyFeatureEnabled);
  if (id === "gift-cards") return Boolean(site.giftCardFeatureEnabled);
  return true;
}

const SHOP_SECTION_IDS = new Set<string>(
  [...MAIN_SECTIONS, ...SETTINGS_SECTIONS].map((section) => section.id),
);

function defaultShopSection(shopEnabled: boolean, site: SiteKind): ShopSection {
  if (site.staffMay) return site.hasSchool ? "orders" : "products";
  if (site.hasSchool) return "school-admissions";
  return shopEnabled ? "products" : "settings";
}

/** Sections that work before the shop is switched on; the rest open Shop settings until then. */
const SECTIONS_WITHOUT_SHOP = new Set<string>([
  "settings",
  "razorpay",
  "temple-schedule",
  "temple-festivals",
  "temple-programmes",
  "institute-courses",
  "institute-workshops",
  "school-admissions",
  "school-visits",
  "school-classes",
  "school-downloads",
  "school-news",
  "school-letter",
]);

export function parseShopSection(
  raw: string | null,
  shopEnabled: boolean,
  site: SiteKind = { hasTempleSchedule: false },
): ShopSection {
  if (raw && !sectionShown(raw, site)) return defaultShopSection(shopEnabled, site);
  if (
    raw &&
    SHOP_SECTION_IDS.has(raw) &&
    (shopEnabled || SECTIONS_WITHOUT_SHOP.has(raw))
  )
    return raw as ShopSection;
  return defaultShopSection(shopEnabled, site);
}
