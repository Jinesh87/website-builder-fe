import { BedDouble, Blocks, Contact, BookOpenText, Bot, CalendarClock, FolderKanban, Languages, LifeBuoy, Mail, ScanLine, ShoppingBag, type LucideIcon } from "lucide-react";
import type { ClientModule, ModuleCategory } from "../../api/client-modules.ts";

/** Icon and page of each module; its texts come from the server. */
const LOOK: Record<string, { icon: LucideIcon; to: string }> = {
  shop: { icon: ShoppingBag, to: "/shop" },
  accounts: { icon: BookOpenText, to: "/accounts" },
  appointments: { icon: CalendarClock, to: "/appointments" },
  support: { icon: LifeBuoy, to: "/tickets" },
  newsletter: { icon: Mail, to: "/newsletter" },
  chatbot: { icon: Bot, to: "/chatbot" },
  // Languages are set per website, on the website's own page.
  languages: { icon: Languages, to: "/websites" },
  production: { icon: ScanLine, to: "/production" },
  projects: { icon: FolderKanban, to: "/projects" },
  rooms: { icon: BedDouble, to: "/rooms" },
  crm: { icon: Contact, to: "/leads" },
};

export const moduleLook = (key: string) => LOOK[key] ?? { icon: Blocks, to: "/dashboard" };

export type AppFilter = "all" | "installed" | ModuleCategory;

export const APP_FILTERS: { id: AppFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "business", label: "Business" },
  { id: "marketing", label: "Marketing" },
  { id: "ai", label: "AI" },
  { id: "installed", label: "Installed" },
];

/** Where a new module is found, for the message after installing. */
export const whereToFind = (key: string) => (key === "languages" ? "Open a website and choose Languages." : "It's in your menu now.");

export function filterModules(modules: ClientModule[], filter: AppFilter, search: string): ClientModule[] {
  const words = search.trim().toLowerCase();
  return modules.filter((module) => {
    if (filter === "installed" ? !module.active : filter !== "all" && module.category !== filter) return false;
    const text = [module, ...module.submodules].map((item) => `${item.name} ${item.summary}`).join(" ");
    return text.toLowerCase().includes(words);
  });
}
