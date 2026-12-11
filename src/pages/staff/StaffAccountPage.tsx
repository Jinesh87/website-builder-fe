import PageHeader from "../../components/app/PageHeader.tsx";
import ChangePasswordSection from "../../components/account/ChangePasswordSection.tsx";
import { useAuth } from "../../auth/auth-context.ts";

/** A staff member's own account: who they are and their password. */
export default function StaffAccountPage() {
  const { user } = useAuth();
  return (
    <div className="max-w-3xl px-6 py-8 sm:px-8">
      <PageHeader title="My account" description={user ? `${user.fullName} · ${user.email ?? ""}` : undefined} />
      <p className="mt-4 text-sm text-ink-body">
        You're on the support team of <span className="font-medium text-ink">{user?.client?.businessName}</span>. To change your name, email
        or phone, ask the business owner.
      </p>
      <ChangePasswordSection />
    </div>
  );
}
