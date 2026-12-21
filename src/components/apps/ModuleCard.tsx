import { Button } from "@heroui/react";
import { Check, Lock } from "lucide-react";
import type { ClientModule } from "../../api/client-modules.ts";
import { moduleLook } from "./module-look.ts";

/** One module on the Apps page. */
export default function ModuleCard({
  module,
  busy,
  disabled,
  onInstall,
  onConfigure,
}: {
  module: ClientModule;
  busy: boolean;
  /** Another module is being changed. */
  disabled: boolean;
  onInstall: () => void;
  onConfigure: () => void;
}) {
  const { icon: Icon } = moduleLook(module.key);
  const count = module.submodules.length;
  return (
    <article className="flex flex-col rounded-xl border border-line bg-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <span className="grid size-11 place-items-center rounded-lg bg-brand-soft text-brand">
          <Icon className="size-5" aria-hidden />
        </span>
        {module.active && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
            <Check className="size-3" aria-hidden /> Installed
          </span>
        )}
      </div>
      <h2 className="mt-4 text-base font-semibold text-ink">{module.name}</h2>
      <p className="mt-1 text-sm text-ink-body">{module.summary}</p>
      {count > 0 && <p className="mt-2 text-xs text-ink-muted">{module.submodules.map((sub) => sub.name).join(" · ")}</p>}
      <div className="mt-auto pt-5">
        {!module.allowed ? (
          <p className="flex items-center gap-1.5 text-sm text-ink-muted">
            <Lock className="size-4" aria-hidden /> Not available for your account. Contact us to get it.
          </p>
        ) : module.active ? (
          <Button fullWidth variant="outline" onPress={onConfigure} isDisabled={disabled}>
            Configure
          </Button>
        ) : (
          <Button fullWidth onPress={onInstall} isPending={busy} isDisabled={busy || disabled}>
            {busy ? "Installing…" : "Install"}
          </Button>
        )}
      </div>
    </article>
  );
}
