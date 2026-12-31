import { useEffect, useState } from "react";
import { Button, Spinner, toast } from "@heroui/react";
import { UserPlus, Users } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import { teamApi, type StaffMember } from "../../api/team.ts";
import { formatWhen } from "../enquiries/enquiry-labels.ts";
import ConfirmDialog from "../ui/ConfirmDialog.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import RowActionsMenu, { type RowActionItem } from "../ui/RowActionsMenu.tsx";
import StaffFormModal from "./StaffFormModal.tsx";
import { accessSummary, STATUS_META } from "./team-labels.ts";

type RowAction = "edit" | "invite" | "disable" | "enable" | "remove";

const TH = "px-3 py-3 font-medium whitespace-nowrap first:pl-5 last:pr-5";
const TD = "px-3 py-3 align-middle first:pl-5 last:pr-5";

function rowActions(member: StaffMember): RowActionItem<RowAction>[] {
  return [
    { id: "edit", label: "Edit" },
    ...(member.status === "INVITED" ? [{ id: "invite" as const, label: "Send the invite again" }] : []),
    member.status === "DISABLED" ? { id: "enable", label: "Turn login back on" } : { id: "disable", label: "Disable login" },
    { id: "remove", label: "Remove", danger: true },
  ];
}

/** The company's staff logins: add, edit, disable or remove them. */
export default function TeamPanel({ modules }: { modules: string[] }) {
  const [members, setMembers] = useState<StaffMember[] | null>(null);
  const [teams, setTeams] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<StaffMember | "new" | null>(null);
  const [removing, setRemoving] = useState<StaffMember | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    teamApi
      .list()
      .then((data) => {
        setMembers(data.members);
        setTeams(data.teams);
      })
      .catch((err: unknown) => setError(errorMessage(err)));
  }, []);

  function replace(member: StaffMember) {
    setMembers((list) => {
      const rows = list ?? [];
      return rows.some((row) => row.id === member.id) ? rows.map((row) => (row.id === member.id ? member : row)) : [...rows, member];
    });
  }

  async function run(member: StaffMember, action: RowAction) {
    if (action === "edit") return setEditing(member);
    if (action === "remove") return setRemoving(member);
    setBusyId(member.id);
    setError(null);
    try {
      if (action === "invite") {
        const { inviteSent } = await teamApi.resendInvite(member.id);
        if (inviteSent) toast.success(`Invite sent to ${member.email}`);
        else setError("The invite email couldn't be sent. Check the email settings and try again.");
      } else {
        const updated = await teamApi.setEnabled(member.id, action === "enable");
        replace(updated);
        toast.success(action === "enable" ? `${member.fullName} can sign in again` : `${member.fullName} can no longer sign in`);
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  async function confirmRemove() {
    if (!removing) return;
    setBusyId(removing.id);
    try {
      await teamApi.remove(removing.id);
      setMembers((list) => (list ?? []).filter((row) => row.id !== removing.id));
      toast.success(`${removing.fullName} was removed`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setRemoving(null);
      setBusyId(null);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm text-ink-body">
          Each person signs in with their own email and password, and sees only what you allow. They never see your plan, payments or settings.
        </p>
        <Button onPress={() => setEditing("new")}>
          <UserPlus className="size-4" aria-hidden />
          Add staff member
        </Button>
      </div>

      {error && (
        <div className="mt-4 max-w-2xl">
          <FormAlert status="danger">{error}</FormAlert>
        </div>
      )}

      <section className="mt-4 overflow-hidden rounded-xl border border-line bg-surface">
        {!members ? (
          <div className="grid place-items-center py-16">{!error && <Spinner aria-label="Loading staff" />}</div>
        ) : members.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <Users className="mx-auto size-8 text-ink-muted" aria-hidden />
            <p className="mt-3 font-medium text-ink">No staff yet</p>
            <p className="mt-1 text-sm text-ink-muted">Add the people who work with you, and choose what each one can do.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-canvas/60 text-xs text-ink-muted">
                <tr>
                  <th className={TH}>Name</th>
                  <th className={TH}>Can use</th>
                  <th className={TH}>Status</th>
                  <th className={TH}>Last signed in</th>
                  <th className={TH}>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {members.map((member) => {
                  const status = STATUS_META[member.status];
                  return (
                    <tr key={member.id}>
                      <td className={TD}>
                        <p className="font-medium text-ink">{member.fullName}</p>
                        <p className="text-xs text-ink-muted">
                          {member.email}
                          {member.phone ? ` · ${member.phone}` : ""}
                        </p>
                      </td>
                      <td className={`${TD} text-ink-body`}>
                        {member.team && <p className="font-medium text-ink">{member.team} team</p>}
                        {accessSummary(member).map((line) => (
                          <p key={line}>{line}</p>
                        ))}
                        {accessSummary(member).length === 0 && <p className="text-ink-muted">Nothing yet</p>}
                      </td>
                      <td className={TD}>
                        <span title={status.hint} className={`rounded-full px-2.5 py-1 text-xs font-medium ${status.className}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className={`${TD} whitespace-nowrap text-ink-muted`}>
                        {member.lastSignedInAt ? formatWhen(member.lastSignedInAt) : "Never"}
                      </td>
                      <td className={`${TD} w-10 text-right`}>
                        <RowActionsMenu
                          ariaLabel={`Actions for ${member.fullName}`}
                          items={rowActions(member)}
                          busy={busyId === member.id}
                          onAction={(action) => void run(member, action)}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {editing && (
        <StaffFormModal
          modules={modules}
          teams={teams}
          member={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
          onSaved={(member, inviteSent) => {
            replace(member);
            // A new team shows in the list for the next person.
            const team = member.team?.trim();
            if (team) setTeams((list) => (list.some((name) => name.toLowerCase() === team.toLowerCase()) ? list : [...list, team].sort()));
            setEditing(null);
            if (inviteSent === false) setError(`${member.fullName} was added, but the invite email couldn't be sent. Use "Send the invite again".`);
            else toast.success(inviteSent ? `Invite sent to ${member.email}` : "Saved");
          }}
        />
      )}

      <ConfirmDialog
        isOpen={removing !== null}
        title="Remove staff member?"
        confirmLabel="Remove"
        tone="danger"
        isPending={busyId !== null && busyId === removing?.id}
        onConfirm={confirmRemove}
        onCancel={() => setRemoving(null)}
      >
        {removing?.fullName} will lose their login. Tickets and project stages given to them are left without a person. To keep their login for later, disable it instead.
      </ConfirmDialog>
    </div>
  );
}
