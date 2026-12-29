import { BedDouble, BookOpenText, Bot, CalendarClock, Globe, Languages, Layers, LayoutDashboard, Mail, QrCode, ScanLine, Search, Server, Settings, ShoppingBag, type LucideIcon } from "lucide-react";

export type ProjectTab =
  | "overview"
  | "search"
  | "deployments"
  | "domains"
  | "hosting"
  | "shop"
  | "accounts"
  | "appointments"
  | "chatbot"
  | "languages"
  | "newsletter"
  | "qr"
  | "production"
  | "rooms"
  | "settings";

const TABS: { id: ProjectTab; label: string; icon: LucideIcon }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "search", label: "Google Search", icon: Search },
  { id: "deployments", label: "Deployments", icon: Layers },
  { id: "domains", label: "Domains", icon: Globe },
  { id: "hosting", label: "Hosting", icon: Server },
  { id: "shop", label: "Shop", icon: ShoppingBag },
  { id: "accounts", label: "Accounts", icon: BookOpenText },
  { id: "appointments", label: "Appointments", icon: CalendarClock },
  { id: "chatbot", label: "AI Chatbot", icon: Bot },
  { id: "languages", label: "Languages", icon: Languages },
  { id: "newsletter", label: "Newsletter", icon: Mail },
  { id: "qr", label: "QR codes", icon: QrCode },
  { id: "production", label: "SketchUp QR", icon: ScanLine },
  { id: "rooms", label: "Rooms", icon: BedDouble },
  { id: "settings", label: "Settings", icon: Settings },
];

export function parseProjectTab(
  value: string | null,
  showShop = false,
  showAppointments = false,
  showChatbot = false,
  showLanguages = false,
  showNewsletter = false,
  showQr = false,
  showAccounts = false,
  showProduction = false,
  showRooms = false,
): ProjectTab {
  const tab = TABS.find((item) => item.id === value)?.id ?? "overview";
  if (tab === "shop" && !showShop) return "overview";
  if (tab === "appointments" && !showAppointments) return "overview";
  if (tab === "chatbot" && !showChatbot) return "overview";
  if (tab === "languages" && !showLanguages) return "overview";
  if (tab === "newsletter" && !showNewsletter) return "overview";
  if (tab === "qr" && !showQr) return "overview";
  if (tab === "accounts" && !showAccounts) return "overview";
  if (tab === "production" && !showProduction) return "overview";
  if (tab === "rooms" && !showRooms) return "overview";
  return tab;
}

export default function ProjectTabs({
  value,
  onChange,
  showShop,
  showAppointments,
  showChatbot,
  showLanguages,
  showNewsletter,
  showQr,
  showAccounts,
  showProduction = false,
  showRooms = false,
}: {
  value: ProjectTab;
  onChange: (tab: ProjectTab) => void;
  showShop: boolean;
  showAppointments: boolean;
  showChatbot: boolean;
  showLanguages: boolean;
  showNewsletter: boolean;
  showQr: boolean;
  showAccounts: boolean;
  showProduction?: boolean;
  showRooms?: boolean;
}) {
  const tabs = TABS.filter(
    (tab) =>
      (tab.id !== "shop" || showShop) &&
      (tab.id !== "appointments" || showAppointments) &&
      (tab.id !== "chatbot" || showChatbot) &&
      (tab.id !== "languages" || showLanguages) &&
      (tab.id !== "newsletter" || showNewsletter) &&
      (tab.id !== "qr" || showQr) &&
      (tab.id !== "accounts" || showAccounts) &&
      (tab.id !== "production" || showProduction) &&
      (tab.id !== "rooms" || showRooms),
  );
  return (
    <div role="tablist" aria-label="Website sections" className="flex gap-1 overflow-x-auto border-b border-line">
      {tabs.map(({ id, label, icon: Icon }) => {
        const active = value === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(id)}
            className={`relative -mb-px flex items-center gap-2 whitespace-nowrap border-b-2 px-3 py-2.5 text-sm transition-colors ${
              active ? "border-ink font-medium text-ink" : "border-transparent text-ink-muted hover:text-ink"
            }`}
          >
            <Icon className="size-4" aria-hidden />
            {label}
          </button>
        );
      })}
    </div>
  );
}
