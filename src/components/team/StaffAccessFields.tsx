import type { StaffCrmAccess, StaffPermission, StaffTicketAccess } from "../../api/team.ts";
import { CheckRow } from "../accounts/accounts-ui.tsx";
import SelectInput from "../ui/SelectInput.tsx";
import { MODULE_ACCESS, togglePermission, type ModuleAccess } from "./module-access.ts";
import { ACCESS_OPTIONS, CRM_ACCESS_OPTIONS, projectLevel, PROJECT_ACTIONS, PROJECT_LEVELS, withProjectLevel } from "./team-labels.ts";

type Props = {
  /** Modules the company has installed: only these are shown. */
  modules: string[];
  permissions: StaffPermission[];
  ticketAccess: StaffTicketAccess;
  crmAccess: StaffCrmAccess;
  onPermissions: (permissions: StaffPermission[]) => void;
  onTicketAccess: (access: StaffTicketAccess) => void;
  onCrmAccess: (access: StaffCrmAccess) => void;
};

const BOX = "space-y-2 rounded-xl border border-line p-4";

/** What a staff member can open, module by module, and what they can do there. */
export default function StaffAccessFields({ modules, permissions, ticketAccess, crmAccess, onPermissions, onTicketAccess, onCrmAccess }: Props) {
  const has = (permission: StaffPermission) => permissions.includes(permission);
  const set = (permission: StaffPermission, on: boolean) => onPermissions(on ? [...permissions, permission] : permissions.filter((item) => item !== permission));
  const level = projectLevel(permissions);

  return (
    <fieldset className="space-y-3">
      <legend className="mb-2 text-sm font-semibold text-ink">What can they do?</legend>
      {modules.includes("projects") && (
        <div className={BOX}>
          <SelectInput label="Projects" value={level} onChange={(next) => onPermissions(withProjectLevel(permissions, next))} options={PROJECT_LEVELS} />
          {level === "own" && <p className="text-xs text-ink-muted">They tick tasks, add files and mark their stages as done. They never see prices.</p>}
          {level === "all" && (
            <div className="space-y-2">
              <p className="text-xs text-ink-muted">They see every project. Tick what else they can do:</p>
              {PROJECT_ACTIONS.map((action) => (
                <CheckRow key={action.permission} checked={has(action.permission)} onChange={(on) => set(action.permission, on)}>
                  {action.label}
                </CheckRow>
              ))}
            </div>
          )}
        </div>
      )}
      {MODULE_ACCESS.filter((item) => !item.module || modules.includes(item.module)).map((item) => (
        <ModuleBox key={item.id} item={item} modules={modules} has={has} onChange={(permission, on) => onPermissions(togglePermission(permissions, item, permission, on))} />
      ))}
      {modules.includes("crm") && (
        <div className={BOX}>
          <SelectInput label="Leads (CRM)" value={crmAccess} onChange={onCrmAccess} options={CRM_ACCESS_OPTIONS} />
        </div>
      )}
      {modules.includes("support") && (
        <div className={BOX}>
          <p className="text-sm font-medium text-ink">Support</p>
          <CheckRow checked={has("support.tickets")} onChange={(on) => set("support.tickets", on)}>
            Answer tickets
          </CheckRow>
          {has("support.tickets") && <SelectInput label="Which tickets can they see?" value={ticketAccess} onChange={onTicketAccess} options={ACCESS_OPTIONS} />}
        </div>
      )}
    </fieldset>
  );
}

type BoxProps = { item: ModuleAccess; modules: string[]; has: (permission: StaffPermission) => boolean; onChange: (permission: StaffPermission, on: boolean) => void };

function ModuleBox({ item, modules, has, onChange }: BoxProps) {
  const { base, actions, extra = [], note } = item;
  const extras = extra.filter((action) => !action.module || modules.includes(action.module));
  const open = [base, ...extras].some((action) => action && has(action.permission));
  return (
    <div className={BOX}>
      <p className="text-sm font-medium text-ink">{item.title}</p>
      {base && (
        <CheckRow checked={has(base.permission)} onChange={(on) => onChange(base.permission, on)}>
          {base.label}
        </CheckRow>
      )}
      {base && has(base.permission) && (
        <div className="space-y-2 border-l border-line pl-4">
          {actions.map((action) => (
            <CheckRow key={action.permission} checked={has(action.permission)} onChange={(on) => onChange(action.permission, on)}>
              {action.label}
            </CheckRow>
          ))}
        </div>
      )}
      {extras.map((action) => (
        <CheckRow key={action.permission} checked={has(action.permission)} onChange={(on) => onChange(action.permission, on)}>
          {action.label}
        </CheckRow>
      ))}
      {open && note && <p className="text-xs text-ink-muted">{note}</p>}
    </div>
  );
}
