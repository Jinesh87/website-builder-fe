import {
  BarChart3,
  CalendarClock,
  ClipboardList,
  Globe,
  Handshake,
  Image,
  Inbox,
  LayoutTemplate,
  Megaphone,
  PartyPopper,
  Server,
  Settings,
  TicketPercent,
  Users,
  Wallet,
} from "lucide-react";
import AppShell, { type ShellNavItem } from "./AppShell.tsx";
import AiSparklesIcon from "../components/icons/AiSparklesIcon.tsx";
import { useNewEnquiryCount } from "../hooks/use-new-enquiry-count.ts";
import { useNewQuestionnaireCount } from "../hooks/use-new-questionnaire-count.ts";
import { usePendingPartnerCount } from "../hooks/use-pending-partner-count.ts";

function adminNav(
  newEnquiries: number,
  newQuestionnaires: number,
  pendingPartners: number,
): ShellNavItem[] {
  return [
    { label: "Clients", icon: Users, to: "/admin", end: true, activePrefixes: ["/admin/clients"] },
    { label: "Enquiries", icon: Inbox, to: "/admin/enquiries", badge: newEnquiries },
    { label: "Questionnaires", icon: ClipboardList, to: "/admin/questionnaires", badge: newQuestionnaires },
    {
      label: "Partner Management",
      icon: Handshake,
      to: "/admin/partners",
      activePrefixes: ["/admin/partners"],
      badge: pendingPartners,
      badgeTone: "amber",
      children: [
        { label: "Applications", to: "/admin/partners?tab=applications", isDefault: true },
        { label: "Commission", to: "/admin/partners?tab=commission" },
        { label: "Audit log", to: "/admin/partners?tab=audit-log" },
      ],
    },
    { label: "All websites", icon: Globe, to: "/admin/websites", activePrefixes: ["/websites/"] },
    { label: "Offers", icon: Megaphone, to: "/admin/offers" },
    { label: "Festival display", icon: PartyPopper, to: "/admin/festivals" },
    { label: "Analytics", icon: BarChart3, to: "/admin/analytics" },
    { label: "AI Usage", icon: AiSparklesIcon, to: "/admin/ai-usage" },
    { label: "Transactions", icon: Wallet, to: "/admin/transactions" },
    { label: "Hosting", icon: CalendarClock, to: "/admin/hosting" },
    { label: "Coupons", icon: TicketPercent, to: "/admin/coupons", activePrefixes: ["/admin/coupons"] },
    { label: "Templates", icon: LayoutTemplate, to: "/admin/templates" },
    { label: "Domains", icon: Server },
    { label: "Media", icon: Image, to: "/admin/media" },
    { label: "Settings", icon: Settings, to: "/admin/settings", activePrefixes: ["/admin/settings"] },
  ];
}

export default function AdminLayout() {
  const newEnquiries = useNewEnquiryCount();
  const newQuestionnaires = useNewQuestionnaireCount();
  const pendingPartners = usePendingPartnerCount();
  return (
    <AppShell
      tone="dark"
      nav={adminNav(newEnquiries, newQuestionnaires, pendingPartners)}
      roleLabel="Super Admin"
      caption="Super Admin"
    />
  );
}
