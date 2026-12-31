import { BarChart3, BedDouble, Blocks, BookOpenText, Bot, CalendarClock, Coins, FolderKanban, Globe, GraduationCap, Inbox, LayoutDashboard, LifeBuoy, Mail, Megaphone, PartyPopper, QrCode, ScanLine, ShoppingBag, UserCog, Users } from "lucide-react";
import { useAuth } from "../auth/auth-context.ts";
import { accountsSections } from "../components/accounts/accounts-sections.ts";
import { SETTINGS_SECTION_IDS } from "../components/shop/shop-sections.ts";
import { useShopWebsites } from "../hooks/use-shop-websites.ts";
import { useSupportUnread } from "../hooks/use-support-unread.ts";
import { useWebsiteEnquiryCounts } from "../hooks/use-website-enquiry-counts.ts";
import AppShell, { type ShellNavChild, type ShellNavItem } from "./AppShell.tsx";

/** Shortcuts under Shop for clients whose shop is turned on; Products is the Shop page's default view. */
const SHOP_LINKS: ShellNavChild[] = [
  { label: "Products", to: "/shop?section=products", isDefault: true },
  { label: "Inventory", to: "/shop?section=inventory" },
  { label: "Stock alerts", to: "/shop?section=stock-alerts" },
  { label: "Orders", to: "/shop?section=orders" },
  { label: "Offers", to: "/shop?section=offers" },
  { label: "Sales summary", to: "/shop/sales" },
  // Shop settings, Invoice template, Order emails, Razorpay, Razorpay logs, WhatsApp offers.
  { label: "Settings", to: "/shop?section=settings", alsoActiveFor: SETTINGS_SECTION_IDS },
];

/** The Shop menu while the chosen website is a school: admissions and fees instead of products and stock. */
const SCHOOL_LINKS: ShellNavChild[] = [
  { label: "Admissions", to: "/shop?section=school-admissions", isDefault: true },
  { label: "Campus visits", to: "/shop?section=school-visits" },
  { label: "Classes, seats & fees", to: "/shop?section=school-classes" },
  { label: "Fee payments", to: "/shop?section=orders" },
  { label: "News & events", to: "/shop?section=school-news" },
  { label: "Settings", to: "/shop?section=settings", alsoActiveFor: SETTINGS_SECTION_IDS },
];

/** Shown once a shop has the POS till turned on in its settings. */
const POS_LINKS: ShellNavChild[] = [
  { label: "POS", to: "/shop/pos" },
  { label: "POS sales", to: "/shop/pos/sales" },
];

/** Shown while Accounts is installed, with or without a shop. */
const accountsLinks = (activeModules: string[]): ShellNavChild[] => accountsSections(activeModules).map(({ id, label }, index) => ({
  label,
  to: `/accounts?section=${id}`,
  isDefault: index === 0,
}));

/** Shown while Appointments is installed; Bookings is the page's default view. */
const APPOINTMENT_LINKS: ShellNavChild[] = [
  { label: "Bookings", to: "/appointments?section=bookings", isDefault: true },
  { label: "Time slots", to: "/appointments?section=slots" },
  { label: "Settings", to: "/appointments?section=settings" },
  { label: "WhatsApp", to: "/appointments?section=whatsapp" },
];

/** Shown while Support tickets is installed. */
const SUPPORT_LINKS: ShellNavChild[] = [
  { label: "Tickets", to: "/tickets" },
  { label: "Team", to: "/team" },
];

/** Shown while Projects is installed. */
const PROJECT_LINKS: ShellNavChild[] = [
  { label: "Projects", to: "/projects?section=projects", isDefault: true },
  { label: "Workflow templates", to: "/projects?section=workflows" },
];

type NavFlags = { schoolOn: boolean; shopOn: boolean; posOn: boolean; appointmentsOn: boolean; supportOn: boolean; chatbotOn: boolean; newsletterOn: boolean; accountsOn: boolean; activeModules: string[] };

function clientNav({ schoolOn, shopOn, posOn, appointmentsOn, supportOn, chatbotOn, newsletterOn, accountsOn, activeModules }: NavFlags, newEnquiries: number, unreadTickets: number): ShellNavItem[] {
  const shopLinks = schoolOn ? SCHOOL_LINKS : posOn ? [...SHOP_LINKS, ...POS_LINKS] : SHOP_LINKS;
  const shop = schoolOn ? { label: "School", icon: GraduationCap } : { label: "Shop", icon: ShoppingBag };
  return [
    { label: "Dashboard", icon: LayoutDashboard, to: "/dashboard", end: true },
    { label: "My websites", icon: Globe, to: "/websites", activePrefixes: ["/websites"] },
    // With the CRM app, enquiries are worked on as leads.
    activeModules.includes("crm")
      ? { label: "Leads", icon: Inbox, to: "/leads", badge: newEnquiries }
      : { label: "Enquiries", icon: Inbox, to: "/enquiries", badge: newEnquiries },
    { label: "Analytics", icon: BarChart3, to: "/analytics" },
    { label: "Offers", icon: Megaphone, to: "/offers" },
    { label: "Festival display", icon: PartyPopper, to: "/festivals" },
    // Modules show while they are installed on the Apps page.
    ...(shopOn ? [{ ...shop, to: "/shop", children: shopLinks, collapsible: true }] : []),
    ...(accountsOn ? [{ label: "Accounts", icon: BookOpenText, to: "/accounts", children: accountsLinks(activeModules), collapsible: true }] : []),
    ...(activeModules.includes("projects") ? [{ label: "Projects", icon: FolderKanban, to: "/projects", children: PROJECT_LINKS, collapsible: true }] : []),
    ...(appointmentsOn
      ? [{ label: "Appointments", icon: CalendarClock, to: "/appointments", activePrefixes: ["/appointments"], children: APPOINTMENT_LINKS, collapsible: true }]
      : []),
    ...(chatbotOn ? [{ label: "AI Chatbot", icon: Bot, to: "/chatbot" }] : []),
    ...(newsletterOn ? [{ label: "Newsletter", icon: Mail, to: "/newsletter" }] : []),
    { label: "QR codes", icon: QrCode, to: "/qr-codes" },
    ...(activeModules.includes("rooms") ? [{ label: "Rooms", icon: BedDouble, to: "/rooms" }] : []),
    ...(activeModules.includes("production") ? [{ label: "SketchUp QR", icon: ScanLine, to: "/production" }] : []),
    ...(supportOn
      ? [{ label: "Support", icon: LifeBuoy, to: "/tickets", activePrefixes: ["/tickets", "/team"], badge: unreadTickets, children: SUPPORT_LINKS, collapsible: true }]
      : []),
    // Staff are added on the Team page, which sits under Support when that is installed.
    ...(!supportOn && activeModules.includes("crm") ? [{ label: "Team", icon: Users, to: "/team" }] : []),
    { label: "Apps", icon: Blocks, to: "/apps" },
    { label: "Connects", icon: Coins, to: "/connects" },
    { label: "Account settings", icon: UserCog, to: "/account" },
  ];
}

export default function ClientLayout() {
  const { user } = useAuth();
  const enquiries = useWebsiteEnquiryCounts();
  const supportOn = Boolean(user?.client?.supportTicketsFeatureEnabled);
  const unreadTickets = useSupportUnread(supportOn);
  // The Shop menu follows the website picked on the Shop page; a school gets the school menu.
  const shopSites = useShopWebsites();
  const schoolOn = Boolean(shopSites.websites?.find((site) => site.id === shopSites.selectedId)?.hasSchool);
  const nav = clientNav(
    {
      schoolOn,
      shopOn: Boolean(user?.client?.shopFeatureEnabled),
      posOn: Boolean(user?.client?.posEnabled),
      appointmentsOn: Boolean(user?.client?.appointmentsFeatureEnabled),
      chatbotOn: Boolean(user?.client?.chatbotFeatureEnabled),
      newsletterOn: Boolean(user?.client?.newsletterFeatureEnabled),
      accountsOn: Boolean(user?.client?.accountsFeatureEnabled),
      supportOn,
      activeModules: user?.client?.activeModules ?? [],
    },
    enquiries.total,
    unreadTickets,
  );
  return <AppShell tone="light" nav={nav} roleLabel="Client" />;
}
