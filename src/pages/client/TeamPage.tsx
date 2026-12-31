import PageHeader from "../../components/app/PageHeader.tsx";
import TeamPanel from "../../components/team/TeamPanel.tsx";
import { useAuth } from "../../auth/auth-context.ts";

/** Client "Team" page: staff logins, each with its own access. */
export default function TeamPage() {
  const { user } = useAuth();
  const modules = user?.client?.activeModules ?? [];
  return (
    <div className="px-6 py-8 sm:px-8">
      <PageHeader title="Team" description="Give each person their own login, and choose what they can see and do." />
      <div className="mt-6">
        <TeamPanel modules={modules} />
      </div>
    </div>
  );
}
