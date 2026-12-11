import { Users } from "lucide-react";
import PageHeader from "../../components/app/PageHeader.tsx";
import TeamPanel from "../../components/team/TeamPanel.tsx";
import { useAuth } from "../../auth/auth-context.ts";

/** Client "Team" page: staff logins that answer support tickets. */
export default function TeamPage() {
  const { user } = useAuth();
  const enabled = Boolean(user?.client?.supportTicketsFeatureEnabled);
  return (
    <div className="px-6 py-8 sm:px-8">
      <PageHeader title="Team" description="Add staff to answer your customers' support tickets." />
      <div className="mt-6">
        {enabled ? (
          <TeamPanel />
        ) : (
          <div className="rounded-xl border border-line bg-surface px-6 py-14 text-center">
            <Users className="mx-auto size-8 text-ink-muted" aria-hidden />
            <p className="mt-3 font-medium text-ink">Team isn't available yet</p>
            <p className="mt-1 text-sm text-ink-muted">Support tickets aren't turned on for your account. Contact us to have them turned on.</p>
          </div>
        )}
      </div>
    </div>
  );
}
