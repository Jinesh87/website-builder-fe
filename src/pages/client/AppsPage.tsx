import { useState } from "react";
import { Spinner } from "@heroui/react";
import { Link, useSearchParams } from "react-router-dom";
import type { ClientModule } from "../../api/client-modules.ts";
import PageHeader from "../../components/app/PageHeader.tsx";
import ModuleCard from "../../components/apps/ModuleCard.tsx";
import ModuleDetails from "../../components/apps/ModuleDetails.tsx";
import { APP_FILTERS, filterModules, moduleLook, whereToFind, type AppFilter } from "../../components/apps/module-look.ts";
import { useClientModules } from "../../components/apps/use-client-modules.ts";
import ShopSearchField from "../../components/shop/ShopSearchField.tsx";
import ConfirmDialog from "../../components/ui/ConfirmDialog.tsx";
import FormAlert from "../../components/ui/FormAlert.tsx";

/** Client "Apps" page: install the modules the business needs. `?app=<key>` opens an installed one to configure it. */
export default function AppsPage() {
  const { modules, error, busyKey, setInstalled } = useClientModules();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filter, setFilter] = useState<AppFilter>("all");
  const [search, setSearch] = useState("");
  const [asking, setAsking] = useState<ClientModule | null>(null);
  const [added, setAdded] = useState<ClientModule | null>(null);
  const opened = modules?.find((module) => module.key === searchParams.get("app") && module.active);
  const shown = modules ? filterModules(modules, filter, search) : [];
  const installedCount = modules?.filter((module) => module.active).length ?? 0;

  async function install(module: ClientModule) {
    setAdded(null);
    if (await setInstalled(module.key, true)) setAdded(module);
    setAsking(null);
  }

  return (
    <div className="px-6 py-8 sm:px-8">
      <PageHeader
        title="Apps"
        description="Add what your business needs. Installing is free, and you can remove an app at any time."
        actions={modules && <p className="text-sm font-medium text-ink">{installedCount} installed</p>}
      />
      <div className="mt-6 space-y-4">
        {error && <FormAlert status="danger">{error}</FormAlert>}
        {added && !opened && (
          <FormAlert status="success">
            {added.name} is installed. {whereToFind(added.key)}{" "}
            <Link to={moduleLook(added.key).to} className="font-medium underline">
              Open it
            </Link>
          </FormAlert>
        )}
        {!modules && !error && (
          <div className="grid place-items-center py-20">
            <Spinner aria-label="Loading apps" />
          </div>
        )}
        {opened && <ModuleDetails module={opened} busyKey={busyKey} onBack={() => setSearchParams({})} onChange={setInstalled} />}
        {modules && !opened && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div role="group" aria-label="Show" className="flex flex-wrap gap-2">
                {APP_FILTERS.map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={filter === id}
                    onClick={() => setFilter(id)}
                    className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                      filter === id ? "border-ink bg-ink text-white" : "border-line bg-surface text-ink-body hover:border-ink-muted"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <ShopSearchField value={search} onChange={setSearch} label="Search apps" />
            </div>
            {shown.length === 0 ? (
              <p className="py-12 text-center text-sm text-ink-muted">No apps match.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {shown.map((module) => (
                  <ModuleCard
                    key={module.key}
                    module={module}
                    busy={busyKey === module.key}
                    disabled={busyKey !== null && busyKey !== module.key}
                    onInstall={() => (module.installNote ? setAsking(module) : void install(module))}
                    onConfigure={() => {
                      setAdded(null);
                      setSearchParams({ app: module.key });
                    }}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
      <ConfirmDialog
        isOpen={asking !== null}
        title={`Install ${asking?.name ?? ""}?`}
        confirmLabel="Install"
        tone="brand"
        isPending={busyKey !== null}
        onConfirm={() => asking && install(asking)}
        onCancel={() => setAsking(null)}
      >
        {asking?.installNote}
      </ConfirmDialog>
    </div>
  );
}
