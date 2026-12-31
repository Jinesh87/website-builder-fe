import { useState } from "react";
import { Button } from "@heroui/react";
import { Pencil, Plus, Trash2, UsersRound } from "lucide-react";
import { crmApi, type CrmMeta, type CrmTeam } from "../../api/crm.ts";
import { errorMessage } from "../../api/http.ts";
import CommonModal from "../ui/CommonModal.tsx";
import ConfirmDialog from "../ui/ConfirmDialog.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import { ROLE_LABEL } from "./lead-labels.ts";

type Draft = { id: string | null; name: string; memberIds: string[] };

type Props = { meta: CrmMeta; onClose: () => void; onChanged: () => void };

/** Owners and managers: sales teams. A lead given to a team shows for all its members until one takes it. */
export default function TeamsDialog({ meta, onClose, onChanged }: Props) {
  const [teams, setTeams] = useState<CrmTeam[]>(meta.teams);
  const [draft, setDraft] = useState<Draft | null>(meta.teams.length ? null : { id: null, name: "", memberIds: [] });
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<CrmTeam | null>(null);
  const nameOf = (id: string) => meta.people.find((person) => person.id === id)?.fullName ?? "Removed";

  async function save() {
    if (!draft) return;
    if (!draft.name.trim()) return setError("Give the team a name.");
    setBusy("save");
    setError(null);
    try {
      const input = { name: draft.name.trim(), memberIds: draft.memberIds };
      const saved = draft.id ? await crmApi.updateTeam(draft.id, input) : await crmApi.createTeam(input);
      setTeams((current) => (draft.id ? current.map((team) => (team.id === saved.id ? saved : team)) : [...current, saved]).sort((a, b) => a.name.localeCompare(b.name)));
      setDraft(null);
      onChanged();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  async function remove(team: CrmTeam) {
    setBusy(team.id);
    setError(null);
    try {
      await crmApi.removeTeam(team.id);
      setTeams((current) => current.filter((item) => item.id !== team.id));
      onChanged();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
      setDeleting(null);
    }
  }

  const toggle = (id: string) =>
    setDraft((current) => current && { ...current, memberIds: current.memberIds.includes(id) ? current.memberIds.filter((item) => item !== id) : [...current.memberIds, id] });

  return (
    <>
    <CommonModal
      isOpen={!deleting}
      onClose={onClose}
      size="md"
      title="Sales teams"
      subtitle="Give a lead to a team: everyone in it sees the lead, and one of them takes it."
      secondaryAction={{ label: "Close", onPress: onClose }}
    >
      <div className="space-y-4">
        {error && <FormAlert status="danger">{error}</FormAlert>}

        {teams.length > 0 && (
          <ul className="divide-y divide-line rounded-xl border border-line">
            {teams.map((team) => (
              <li key={team.id} className="flex items-start justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="font-medium text-ink">{team.name}</p>
                  <p className="text-sm text-ink-muted">{team.memberIds.length ? team.memberIds.map(nameOf).join(", ") : "Nobody in it yet"}</p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <Button size="sm" variant="ghost" isIconOnly aria-label={`Edit ${team.name}`} onPress={() => setDraft({ id: team.id, name: team.name, memberIds: team.memberIds })}>
                    <Pencil className="size-4" aria-hidden />
                  </Button>
                  <Button size="sm" variant="ghost" isIconOnly aria-label={`Delete ${team.name}`} isPending={busy === team.id} onPress={() => setDeleting(team)}>
                    <Trash2 className="size-4" aria-hidden />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {draft ? (
          <div className="space-y-3 rounded-xl border border-brand/25 bg-brand-soft/40 p-4">
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-ink">Team name</span>
              <input
                autoFocus
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                maxLength={80}
                placeholder="e.g. Interiors team"
                className="h-9 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink"
              />
            </label>
            <fieldset>
              <legend className="mb-1 text-sm font-medium text-ink">Who is in it</legend>
              <div className="grid gap-1 sm:grid-cols-2">
                {meta.people.map((person) => (
                  <label key={person.id} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-surface">
                    <input type="checkbox" checked={draft.memberIds.includes(person.id)} onChange={() => toggle(person.id)} className="size-4 accent-brand" />
                    <span className="text-ink">{person.id === meta.me.id ? `${person.fullName} (me)` : person.fullName}</span>
                    <span className="text-xs text-ink-muted">{ROLE_LABEL[person.role]}</span>
                  </label>
                ))}
              </div>
              {meta.people.length <= 1 && <p className="mt-1 text-xs text-ink-muted">Add staff on the Team page and give them access to leads first.</p>}
            </fieldset>
            <div className="flex gap-2">
              <Button size="sm" isPending={busy === "save"} onPress={save}>
                {draft.id ? "Save team" : "Add team"}
              </Button>
              {teams.length > 0 && (
                <Button size="sm" variant="secondary" onPress={() => setDraft(null)}>
                  Cancel
                </Button>
              )}
            </div>
          </div>
        ) : (
          <Button variant="secondary" onPress={() => setDraft({ id: null, name: "", memberIds: [] })}>
            <Plus className="size-4" aria-hidden /> New team
          </Button>
        )}
        {teams.length === 0 && !draft && (
          <p className="flex items-center gap-2 text-sm text-ink-muted">
            <UsersRound className="size-4" aria-hidden /> No teams yet.
          </p>
        )}
      </div>
    </CommonModal>
    <ConfirmDialog
      isOpen={deleting !== null}
      title={`Delete ${deleting?.name ?? "this team"}?`}
      confirmLabel="Delete"
      tone="danger"
      isPending={busy === deleting?.id}
      onCancel={() => setDeleting(null)}
      onConfirm={() => deleting && remove(deleting)}
    >
      Its leads stay, just without a team.
    </ConfirmDialog>
    </>
  );
}
