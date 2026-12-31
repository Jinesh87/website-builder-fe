import { useState } from "react";
import { ApiError, errorMessage } from "../../api/http.ts";
import { teamApi, type StaffMember, type StaffCrmAccess, type StaffPermission, type StaffTicketAccess } from "../../api/team.ts";
import CommonModal from "../ui/AppModal.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import TextInput from "../ui/TextInput.tsx";
import StaffAccessFields from "./StaffAccessFields.tsx";
import TeamSelect from "./TeamSelect.tsx";

type Props = {
  /** Omit to add a new staff member. */
  member?: StaffMember;
  /** The company's installed modules. */
  modules: string[];
  /** Team names the company uses already. */
  teams: string[];
  onClose: () => void;
  onSaved: (member: StaffMember, inviteSent?: boolean) => void;
};

/** Add a staff member (they get an email to set their password) or edit one. */
export default function StaffFormModal({ member, modules, teams, onClose, onSaved }: Props) {
  const editing = Boolean(member);
  const [fullName, setFullName] = useState(member?.fullName ?? "");
  const [email, setEmail] = useState(member?.email ?? "");
  const [phone, setPhone] = useState(member?.phone ?? "");
  const [team, setTeam] = useState(member?.team ?? "");
  const [ticketAccess, setTicketAccess] = useState<StaffTicketAccess>(member?.ticketAccess ?? "ASSIGNED");
  const [crmAccess, setCrmAccess] = useState<StaffCrmAccess>(member?.crmAccess ?? "NONE");
  const [permissions, setPermissions] = useState<StaffPermission[]>(member?.permissions ?? (modules.includes("projects") ? ["projects.own"] : []));
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Leads can only be given while the CRM app is installed; otherwise it stays as it was.
  const crm = modules.includes("crm") ? crmAccess : undefined;
  const allowed = permissions.length > 0 || Boolean(crm && crm !== "NONE");

  async function save() {
    setSaving(true);
    setError(null);
    setFieldErrors({});
    try {
      if (member) {
        onSaved(await teamApi.update(member.id, { fullName: fullName.trim(), phone: phone.trim(), team: team.trim(), ticketAccess, crmAccess: crm, permissions }));
      } else {
        const result = await teamApi.add({ fullName: fullName.trim(), email: email.trim(), phone: phone.trim() || undefined, team: team.trim() || undefined, ticketAccess, crmAccess: crm, permissions });
        onSaved(result.member, result.inviteSent);
      }
    } catch (err) {
      if (err instanceof ApiError) setFieldErrors(err.fieldErrors());
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  const canSave = fullName.trim().length > 0 && (editing || (email.trim().length > 0 && allowed)) && !saving;

  return (
    <CommonModal
      isOpen
      onClose={onClose}
      size="md"
      title={editing ? "Edit staff member" : "Add staff member"}
      subtitle={editing ? member?.email : "They'll get an email to set their password and sign in."}
      primaryAction={{ label: editing ? "Save" : "Add and send invite", onPress: save, isPending: saving, isDisabled: !canSave }}
      secondaryAction={{ label: "Cancel", onPress: onClose }}
    >
      <div className="space-y-4">
        {error && <FormAlert status="danger">{error}</FormAlert>}
        <TextInput label="Full name" name="staff-name" value={fullName} onChange={setFullName} error={fieldErrors.fullName} isRequired autoFocus />
        {!editing && (
          <TextInput
            label="Email"
            name="staff-email"
            type="email"
            value={email}
            onChange={setEmail}
            error={fieldErrors.email}
            description="They sign in with this email. It can't be one that already has an account."
            isRequired
          />
        )}
        <TextInput label="Phone (optional)" name="staff-phone" type="tel" value={phone} onChange={setPhone} error={fieldErrors.phone} />
        {modules.includes("projects") && (
          <TeamSelect
            label="Team or department (optional)"
            teams={teams}
            value={team}
            onChange={setTeam}
            error={fieldErrors.team}
            description="Project stages given to this team are theirs too, and they get its reminders."
          />
        )}
        <StaffAccessFields
          modules={modules}
          permissions={permissions}
          ticketAccess={ticketAccess}
          crmAccess={crmAccess}
          onPermissions={setPermissions}
          onTicketAccess={setTicketAccess}
          onCrmAccess={setCrmAccess}
        />
        {!allowed && <p className="text-xs text-red-600">{editing ? "With nothing allowed, they can sign in but only see their own account." : "Choose at least one thing they can do."}</p>}
      </div>
    </CommonModal>
  );
}
