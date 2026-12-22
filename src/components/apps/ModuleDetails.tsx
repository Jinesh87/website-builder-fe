import { useState } from "react";
import { Button, Label, Switch } from "@heroui/react";
import { buttonVariants } from "@heroui/styles";
import { ChevronLeft } from "lucide-react";
import { Link } from "react-router-dom";
import type { ClientModule } from "../../api/client-modules.ts";
import ConfirmDialog from "../ui/ConfirmDialog.tsx";
import { moduleLook } from "./module-look.ts";

/** An installed module: turn its features on or off, open it or remove it. */
export default function ModuleDetails({
  module,
  busyKey,
  onBack,
  onChange,
}: {
  module: ClientModule;
  busyKey: string | null;
  onBack: () => void;
  onChange: (key: string, installed: boolean) => Promise<boolean>;
}) {
  const [removing, setRemoving] = useState(false);
  const { icon: Icon, to } = moduleLook(module.key);
  return (
    <div className="max-w-2xl space-y-4">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-ink">
        <ChevronLeft className="size-4" aria-hidden /> Apps
      </button>
      <section className="rounded-xl border border-line bg-surface">
        <div className="flex flex-wrap items-center gap-4 p-5">
          <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
            <Icon className="size-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1 basis-60">
            <h2 className="text-base font-semibold text-ink">{module.name}</h2>
            <p className="mt-0.5 text-sm text-ink-body">{module.summary}</p>
          </div>
          <Link to={to} className={buttonVariants({ size: "sm" })}>
            Open
          </Link>
        </div>
        {module.installNote && <p className="border-t border-line px-5 py-3 text-sm text-ink-body">{module.installNote}</p>}
        {module.submodules.length > 0 && (
          <ul className="divide-y divide-line border-t border-line">
            {module.submodules.map((sub) => (
              <li key={sub.key} className="flex items-center justify-between gap-4 px-5 py-3.5">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink">{sub.name}</p>
                  <p className="text-sm text-ink-muted">{sub.summary}</p>
                </div>
                {sub.allowed ? (
                  <Switch isSelected={sub.installed} onChange={(on) => void onChange(sub.key, on)} isDisabled={busyKey !== null}>
                    <Switch.Content>
                      <Switch.Control>
                        <Switch.Thumb />
                      </Switch.Control>
                      <Label className="sr-only">{sub.name}</Label>
                    </Switch.Content>
                  </Switch>
                ) : (
                  <span className="shrink-0 text-sm text-ink-muted">Not available</span>
                )}
              </li>
            ))}
          </ul>
        )}
        <div className="flex justify-end border-t border-line px-5 py-3">
          <Button size="sm" variant="ghost" onPress={() => setRemoving(true)} isDisabled={busyKey !== null}>
            Remove {module.name}
          </Button>
        </div>
      </section>
      <ConfirmDialog
        isOpen={removing}
        title={`Remove ${module.name}?`}
        confirmLabel="Remove"
        tone="danger"
        isPending={busyKey === module.key}
        onConfirm={async () => {
          const done = await onChange(module.key, false);
          setRemoving(false);
          if (done) onBack();
        }}
        onCancel={() => setRemoving(false)}
      >
        {module.removeNote} Nothing is deleted: install it again and everything is back.
      </ConfirmDialog>
    </div>
  );
}
