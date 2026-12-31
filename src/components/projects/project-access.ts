import type { StaffPermission } from "../../api/team.ts";
import type { ProjectPerson } from "../../api/projects.ts";
import type { AuthUser } from "../../api/auth.ts";
import { useAuth } from "../../auth/auth-context.ts";

/** What this person can do in Projects. The owner can do everything; the server checks every request again. */
export function projectAccess(user: Pick<AuthUser, "id" | "role" | "permissions" | "team"> | null) {
  const isStaff = user?.role === "STAFF";
  const may = (permission: StaffPermission) => !isStaff || Boolean(user?.permissions?.includes(permission));
  const team = user?.team?.trim().toLowerCase();
  return {
    isStaff,
    /** Theirs to work on: given to them, or to their team with nobody named. */
    isMine: (stage: { owner: { id: string } | null; ownerTeam: string | null }) =>
      stage.owner ? stage.owner.id === user?.id : Boolean(team) && stage.ownerTeam?.trim().toLowerCase() === team,
    userId: user?.id ?? null,
    /** Every project, not only the ones with a stage of theirs. */
    view: may("projects.view"),
    edit: may("projects.edit"),
    approve: may("projects.approve"),
    remove: may("projects.delete"),
    money: may("projects.money"),
    reports: may("projects.reports"),
  };
}

export const useProjectAccess = () => projectAccess(useAuth().user);

/** Choices for "Responsible person"; says when someone can't open Projects yet. */
export const personOptions = (people: ProjectPerson[]) =>
  people.map((person) => ({ value: person.id, label: person.canOpen ? person.fullName : `${person.fullName} (no Projects access yet)` }));
