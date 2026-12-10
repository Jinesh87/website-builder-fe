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
  | "coupons"
  | "delivery"
  | "razorpay"
  | "razorpay-logs"
  | "whatsapp"
  | "temple-schedule"
  | "temple-festivals"
  | "temple-programmes"
  | "institute-courses"
  | "institute-workshops";

type Tab = { id: ShopSection; label: string };

/** Day-to-day views: the main tab row. "Settings" (last) opens the settings views below. */
export const MAIN_SECTIONS: Tab[] = [
  { id: "category", label: "Category" },
  // Temple template sites only (see sectionShown).
  { id: "temple-schedule", label: "Temple schedule" },
  { id: "temple-festivals", label: "Festivals" },
  { id: "temple-programmes", label: "Community programmes" },
  // Institute template sites only.
  { id: "institute-courses", label: "Courses" },
  { id: "institute-workshops", label: "Workshops" },
  { id: "products", label: "Products" },
  { id: "customers", label: "Customers" },
  { id: "orders", label: "Orders" },
  { id: "returns", label: "Returns" },
  { id: "coupons", label: "Coupons" },
  { id: "delivery", label: "Delivery" },
  { id: "inventory", label: "Inventory" },
  { id: "inventory-log", label: "Inventory log" },
];

/** Shop → Settings: their own tab row. */
export const SETTINGS_SECTIONS: Tab[] = [
  { id: "settings", label: "Shop settings" },
  { id: "invoice-template", label: "Invoice template" },
  { id: "order-emails", label: "Order emails" },
  { id: "razorpay", label: "Razorpay" },
  { id: "razorpay-logs", label: "Razorpay logs" },
  { id: "whatsapp", label: "WhatsApp offers" },
];

export const SETTINGS_SECTION_IDS: string[] = SETTINGS_SECTIONS.map((section) => section.id);
export const isSettingsSection = (id: string) => SETTINGS_SECTION_IDS.includes(id);

export type SiteKind = { hasTempleSchedule: boolean; hasInstitute?: boolean };

/** Temple sites also get Temple schedule, Festivals and Community programmes; institute sites Courses and Workshops. */
export function sectionShown(id: string, site: SiteKind) {
  if (id.startsWith("temple-")) return site.hasTempleSchedule;
  if (id.startsWith("institute-")) return Boolean(site.hasInstitute);
  return true;
}

const SHOP_SECTION_IDS = new Set<string>([...MAIN_SECTIONS, ...SETTINGS_SECTIONS].map((section) => section.id));

function defaultShopSection(shopEnabled: boolean): ShopSection {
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
]);

export function parseShopSection(raw: string | null, shopEnabled: boolean, site: SiteKind = { hasTempleSchedule: false }): ShopSection {
  if (raw && !sectionShown(raw, site)) return defaultShopSection(shopEnabled);
  if (raw && SHOP_SECTION_IDS.has(raw) && (shopEnabled || SECTIONS_WITHOUT_SHOP.has(raw))) return raw as ShopSection;
  return defaultShopSection(shopEnabled);
}
