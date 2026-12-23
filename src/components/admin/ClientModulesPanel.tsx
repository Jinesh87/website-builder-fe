import { useEffect, useState } from "react";
import { Button, Label, Switch } from "@heroui/react";
import { adminClientModulesApi, type ClientModule, type Submodule } from "../../api/client-modules.ts";
import { errorMessage } from "../../api/http.ts";
import CommonModal from "../ui/AppModal.tsx";
import FormAlert from "../ui/FormAlert.tsx";

type Change = { installed?: boolean; allowed?: boolean };

/** Super Admin: which modules this company may use, and which it has installed. */
export default function ClientModulesPanel({ clientId }: { clientId: string }) {
  const [modules, setModules] = useState<ClientModule[] | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    adminClientModulesApi
      .list(clientId)
      .then((list) => !cancelled && setModules(list))
      .catch((err: unknown) => !cancelled && setError(errorMessage(err)));
    return () => {
      cancelled = true;
    };
  }, [clientId]);

  async function change(key: string, next: Change) {
    setSaving(true);
    setError(null);
    try {
      setModules(await adminClientModulesApi.change(clientId, key, next));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const installed = modules?.filter((module) => module.active) ?? [];
  // "Super Admin only" modules are off for everyone until given, so they aren't listed as blocked.
  const blocked = modules?.flatMap((module) => [module, ...module.submodules]).filter((item) => !item.allowed && !("adminOnly" in item && item.adminOnly)) ?? [];

  return (
    <section className="rounded-xl border border-line bg-surface p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 max-w-2xl">
          <h2 className="text-base font-semibold text-ink">Modules</h2>
          <p className="mt-1 text-sm text-ink-body">The company installs these itself on its Apps page. You choose what it may use.</p>
          {modules && (
            <dl className="mt-3 space-y-1 text-sm">
              <div className="flex gap-2">
                <dt className="w-24 shrink-0 text-ink-muted">Installed</dt>
                <dd className="text-ink">{installed.map((module) => module.name).join(", ") || "None"}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-24 shrink-0 text-ink-muted">Not allowed</dt>
                <dd className="text-ink">{blocked.map((item) => item.name).join(", ") || "None"}</dd>
              </div>
            </dl>
          )}
        </div>
        <Button size="sm" variant="outline" onPress={() => setOpen(true)} isDisabled={!modules}>
          Manage modules
        </Button>
      </div>
      {error && !open && (
        <div className="mt-4 max-w-2xl">
          <FormAlert status="danger">{error}</FormAlert>
        </div>
      )}
      <CommonModal
        isOpen={open && modules !== null}
        onClose={() => setOpen(false)}
        size="lg"
        title="Manage modules"
        subtitle="Turn off Allowed for anything this company shouldn't have. Turning a module off hides it and stops it on the company's websites; its data is kept. Changes save right away."
        subtitleClassName="whitespace-normal!"
        // The column headings stick to the very top while scrolling.
        bodyWrapperClass="pt-0!"
        primaryAction={{ label: "Done", onPress: () => setOpen(false) }}
      >
        {error && (
          <div className="pt-4">
            <FormAlert status="danger">{error}</FormAlert>
          </div>
        )}
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 z-10 bg-surface">
            <tr className="border-b border-line text-xs text-ink-muted">
              <th className="py-2 font-medium">Module</th>
              <th className="w-20 px-2 py-2 font-medium">Allowed</th>
              <th className="w-20 px-2 py-2 font-medium">Installed</th>
            </tr>
          </thead>
          <tbody>
            {modules?.flatMap((module) => [
              <ModuleRow key={module.key} item={module} parent={null} saving={saving} onChange={change} />,
              ...module.submodules.map((sub) => <ModuleRow key={sub.key} item={sub} parent={module} saving={saving} onChange={change} />),
            ])}
          </tbody>
        </table>
      </CommonModal>
    </section>
  );
}

function ModuleRow({
  item,
  parent,
  saving,
  onChange,
}: {
  item: Submodule;
  /** The module of a submodule row. */
  parent: ClientModule | null;
  saving: boolean;
  onChange: (key: string, next: Change) => Promise<void>;
}) {
  const parentOff = parent !== null && !parent.active;
  return (
    <tr className={parent ? "" : "border-t border-line first:border-t-0"}>
      <td className={`py-2.5 pr-3 ${parent ? "pl-6" : ""}`}>
        <p className={parent ? "text-ink-body" : "font-medium text-ink"}>{item.name}</p>
        {!parent && <p className="text-xs text-ink-muted">{item.summary}</p>}
        {!parent && "adminOnly" in item && Boolean(item.adminOnly) && (
          <p className="mt-1 text-xs font-medium text-amber-800">Super Admin only: the company can't see it until you allow it.</p>
        )}
      </td>
      <td className="px-2 py-2.5">
        <Toggle label={`${item.name} allowed`} on={item.allowed} disabled={saving || parent?.allowed === false} onChange={(allowed) => void onChange(item.key, { allowed })} />
      </td>
      <td className="px-2 py-2.5">
        <Toggle label={`${item.name} installed`} on={item.active} disabled={saving || !item.allowed || parentOff} onChange={(installed) => void onChange(item.key, { installed })} />
      </td>
    </tr>
  );
}

function Toggle({ label, on, disabled, onChange }: { label: string; on: boolean; disabled: boolean; onChange: (on: boolean) => void }) {
  return (
    <Switch isSelected={on} onChange={onChange} isDisabled={disabled}>
      <Switch.Content>
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
        <Label className="sr-only">{label}</Label>
      </Switch.Content>
    </Switch>
  );
}
