import { useState } from "react";
import { ApiError, errorMessage } from "../../api/http.ts";
import { teamApi, type StaffMember, type StaffCrmAccess, type StaffTicketAccess } from "../../api/team.ts";
import CommonModal from "../ui/AppModal.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import SelectInput from "../ui/SelectInput.tsx";
import TextInput from "../ui/TextInput.tsx";
import { ACCESS_OPTIONS, CRM_ACCESS_OPTIONS } from "./team-labels.ts";

type Props = {
  /** Omit to add a new staff member. */
  member?: StaffMember;
  onClose: () => void;
  onSaved: (member: StaffMember, inviteSent?: boolean) => void;
};

/** Add a staff member (they get an email to set their password) or edit one. */
export default function StaffFormModal({ member, onClose, onSaved }: Props) {
  const editing = Boolean(member);
  const [fullName, setFullName] = useState(member?.fullName ?? "");
  const [email, setEmail] = useState(member?.email ?? "");
  const [phone, setPhone] = useState(member?.phone ?? "");
  const [ticketAccess, setTicketAccess] = useState<StaffTicketAccess>(member?.ticketAccess ?? "ASSIGNED");
  const [crmAccess, setCrmAccess] = useState<StaffCrmAccess>(member?.crmAccess ?? "NONE");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    setError(null);
    setFieldErrors({});
    try {
      if (member) {
        onSaved(await teamApi.update(member.id, { fullName: fullName.trim(), phone: phone.trim(), ticketAccess, crmAccess }));
      } else {
        const result = await teamApi.add({ fullName: fullName.trim(), email: email.trim(), phone: phone.trim() || undefined, ticketAccess, crmAccess });
        onSaved(result.member, result.inviteSent);
      }
    } catch (err) {
      if (err instanceof ApiError) setFieldErrors(err.fieldErrors());
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  const canSave = fullName.trim().length > 0 && (editing || email.trim().length > 0) && !saving;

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
        <SelectInput label="Which tickets can they see?" value={ticketAccess} onChange={setTicketAccess} options={ACCESS_OPTIONS} />
        <SelectInput label="Which leads can they see? (CRM app)" value={crmAccess} onChange={setCrmAccess} options={CRM_ACCESS_OPTIONS} />
      </div>
    </CommonModal>
  );
}
