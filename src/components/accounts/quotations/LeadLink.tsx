import { Link } from "react-router-dom";
import { Contact } from "lucide-react";
import { useAuth } from "../../../auth/auth-context.ts";

/** On a quotation made from a CRM lead: the way back to that lead (for people who can open leads). */
export default function LeadLink({ lead }: { lead: { id: string; referenceId: string } }) {
  const { user } = useAuth();
  const canOpen = Boolean(user?.client?.activeModules?.includes("crm")) && (user?.role !== "STAFF" || (user?.crmAccess ?? "NONE") !== "NONE");
  return (
    <p className="flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm text-ink-body">
      <Contact className="size-4 text-ink-muted" aria-hidden />
      Made for lead
      {canOpen ? (
        <Link to={`/leads?lead=${lead.id}`} className="font-medium text-brand hover:underline">
          {lead.referenceId}
        </Link>
      ) : (
        <span className="font-medium text-ink">{lead.referenceId}</span>
      )}
    </p>
  );
}
