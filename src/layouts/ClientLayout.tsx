import { BarChart3, Bot, Coins, Globe, Image, Inbox, LayoutDashboard, Mail, ShoppingBag, UserCog } from "lucide-react";
import { useAuth } from "../auth/auth-context.ts";
import { SETTINGS_SECTION_IDS } from "../components/shop/shop-sections.ts";
import { useWebsiteEnquiryCounts } from "../hooks/use-website-enquiry-counts.ts";
import AppShell, { type ShellNavChild, type ShellNavItem } from "./AppShell.tsx";

/** Shortcuts under Shop for clients whose shop is turned on; Products is the Shop page's default view. */
const SHOP_LINKS: ShellNavChild[] = [
  { label: "Products", to: "/shop?section=products", isDefault: true },
  { label: "Inventory", to: "/shop?section=inventory" },
  { label: "Orders", to: "/shop?section=orders" },
  { label: "Sales summary", to: "/shop/sales" },
  // Shop settings, Invoice template, Order emails, Razorpay, Razorpay logs, WhatsApp offers.
  { label: "Settings", to: "/shop?section=settings", alsoActiveFor: SETTINGS_SECTION_IDS },
];

/** Shown once a shop has the POS till turned on in its settings. */
const POS_LINKS: ShellNavChild[] = [
  { label: "POS", to: "/shop/pos" },
  { label: "POS sales", to: "/shop/pos/sales" },
];

function clientNav(shopOn: boolean, posOn: boolean, newEnquiries: number): ShellNavItem[] {
  const shopLinks = posOn ? [...SHOP_LINKS, ...POS_LINKS] : SHOP_LINKS;
  return [
    { label: "Dashboard", icon: LayoutDashboard, to: "/dashboard", end: true },
    { label: "My websites", icon: Globe, to: "/websites", activePrefixes: ["/websites"] },
    { label: "Enquiries", icon: Inbox, to: "/enquiries", badge: newEnquiries },
    { label: "Analytics", icon: BarChart3, to: "/analytics" },
    { label: "Shop", icon: ShoppingBag, to: "/shop", ...(shopOn ? { children: shopLinks, collapsible: true } : {}) },
    { label: "AI Chatbot", icon: Bot, to: "/chatbot" },
    { label: "Newsletter", icon: Mail, to: "/newsletter" },
    { label: "Media library", icon: Image, to: "/media" },
    { label: "Connects", icon: Coins, to: "/connects" },
    { label: "Account settings", icon: UserCog, to: "/account" },
  ];
}

export default function ClientLayout() {
  const { user } = useAuth();
  const enquiries = useWebsiteEnquiryCounts();
  const nav = clientNav(Boolean(user?.client?.shopFeatureEnabled), Boolean(user?.client?.posEnabled), enquiries.total);
  return <AppShell tone="light" nav={nav} roleLabel="Client" />;
}
