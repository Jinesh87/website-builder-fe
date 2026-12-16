import { useCallback, useEffect, useState } from "react";
import { Button, Spinner, toast } from "@heroui/react";
import { Check, Copy, Eye, Mail, Pencil, Plus, Trash2 } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import type { StockAlertEmailSettings, StockAlertTemplate, stockAlertsApi } from "../../api/stock-alerts.ts";
import CommonModal from "../ui/AppModal.tsx";
import ConfirmDialog from "../ui/ConfirmDialog.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import StockAlertTemplateEditor, { AlertPreview } from "./StockAlertTemplateEditor.tsx";

type Api = ReturnType<typeof stockAlertsApi>;

/** "{{item}} is back" → "[Product + option] is back", so owners can read a template at a glance. */
const TAG_NAMES: Record<string, string> = {
  item: "Product + option",
  productName: "Product",
  option: "Option",
  price: "Price",
  shopName: "Shop name",
  buyLink: "Buy link",
};
function readable(text: string): string {
  return text.replace(/\{\{(\w+)\}\}/g, (tag, key: string) => (TAG_NAMES[key] ? `[${TAG_NAMES[key]}]` : tag));
}

/**
 * Shop → Stock alerts → Alert email: pick the email shoppers get when an item is back, from ready-made
 * templates or ones the owner wrote. Ready-made ones can be copied and changed.
 */
export default function StockAlertEmailCard({ api }: { api: Api }) {
  const [settings, setSettings] = useState<StockAlertEmailSettings | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<StockAlertTemplate | null>(null);
  const [previewing, setPreviewing] = useState<StockAlertTemplate | null>(null);
  const [deleting, setDeleting] = useState<StockAlertTemplate | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(() => {
    api
      .emailSettings()
      .then(setSettings)
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [api]);

  useEffect(load, [load]);

  async function choose(template: StockAlertTemplate) {
    setBusy(template.id);
    setError(null);
    try {
      setSettings(await api.useTemplate(template.id));
      toast.success(`Back-in-stock emails now use “${template.name}”`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  async function saved(template: StockAlertTemplate, use: boolean) {
    setEditing(null);
    try {
      if (use) {
        setSettings(await api.useTemplate(template.id));
        toast.success(`Saved. Back-in-stock emails now use “${template.name}”`);
      } else {
        load();
        toast.success("Template saved");
      }
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function remove() {
    if (!deleting) return;
    setBusy(deleting.id);
    try {
      await api.deleteTemplate(deleting.id);
      setDeleting(null);
      load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  const all = settings ? [...settings.presets, ...settings.templates] : [];
  const standard = settings?.presets[0];

  return (
    <section className="rounded-xl border border-line bg-surface">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex items-start gap-3">
          <Mail className="mt-0.5 size-4 shrink-0 text-ink-muted" aria-hidden />
          <div>
            <h3 className="text-sm font-semibold text-ink">Alert email</h3>
            <p className="mt-0.5 text-xs text-ink-muted">
              Choose the email shoppers get when an item is back. Copy a ready-made one to write your own.
            </p>
          </div>
        </div>
        {standard && (
          <Button size="sm" variant="outline" onPress={() => setEditing(standard)}>
            <Plus className="size-3.5" aria-hidden />
            New template
          </Button>
        )}
      </div>

      {error && (
        <div className="px-5 pt-4">
          <FormAlert status="danger">{error}</FormAlert>
        </div>
      )}
      {!settings && !error && (
        <div className="grid place-items-center py-10">
          <Spinner size="sm" />
        </div>
      )}

      {settings && (
        <ul className="grid gap-3 p-5 sm:grid-cols-2 xl:grid-cols-3">
          {all.map((template) => {
            const active = template.id === settings.active;
            return (
              <li
                key={template.id}
                className={`flex flex-col rounded-lg border p-4 ${active ? "border-brand ring-1 ring-brand/30" : "border-line"}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-ink">{template.name}</p>
                  {active ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand/10 px-2 py-0.5 text-xs font-medium text-brand">
                      <Check className="size-3" aria-hidden />
                      In use
                    </span>
                  ) : (
                    <span className="shrink-0 text-xs text-ink-muted">{template.preset ? "Ready-made" : "Yours"}</span>
                  )}
                </div>
                <p className="mt-2 line-clamp-1 text-xs font-medium text-ink-body">{readable(template.subject)}</p>
                <p className="mt-1 line-clamp-3 flex-1 text-xs text-ink-muted">{readable(template.message).replace(/\s+/g, " ")}</p>
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {!active && (
                    <Button size="sm" onPress={() => void choose(template)} isDisabled={busy !== null}>
                      {busy === template.id ? "Saving…" : "Use this"}
                    </Button>
                  )}
                  <IconButton label={`Preview ${template.name}`} onPress={() => setPreviewing(template)}>
                    <Eye className="size-4" aria-hidden />
                  </IconButton>
                  <IconButton label={template.preset ? `Copy and edit ${template.name}` : `Edit ${template.name}`} onPress={() => setEditing(template)}>
                    {template.preset ? <Copy className="size-4" aria-hidden /> : <Pencil className="size-4" aria-hidden />}
                  </IconButton>
                  {!template.preset && (
                    <IconButton label={`Delete ${template.name}`} onPress={() => setDeleting(template)} danger>
                      <Trash2 className="size-4" aria-hidden />
                    </IconButton>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {editing && settings && (
        <StockAlertTemplateEditor
          api={api}
          template={editing}
          inUse={editing.id === settings.active}
          onClose={() => setEditing(null)}
          onSaved={(template, use) => void saved(template, use)}
        />
      )}

      {previewing && (
        <CommonModal
          isOpen
          onClose={() => setPreviewing(null)}
          size="lg"
          title={previewing.name}
          subtitle="Shown with one of your products."
          secondaryAction={{ label: "Close", onPress: () => setPreviewing(null) }}
        >
          <AlertPreview api={api} fields={previewing} />
        </CommonModal>
      )}

      <ConfirmDialog
        isOpen={deleting !== null}
        title="Delete this template?"
        confirmLabel="Delete"
        tone="danger"
        isPending={busy !== null}
        onConfirm={() => void remove()}
        onCancel={() => setDeleting(null)}
      >
        {deleting && (
          <p className="text-sm text-ink-body">
            “{deleting.name}” will be deleted.
            {deleting.id === settings?.active ? " Back-in-stock emails will go back to the Standard one." : ""}
          </p>
        )}
      </ConfirmDialog>
    </section>
  );
}

function IconButton({ label, onPress, danger, children }: { label: string; onPress: () => void; danger?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onPress}
      title={label}
      aria-label={label}
      className={`grid size-8 place-items-center rounded-lg text-ink-muted ${danger ? "hover:bg-danger/10 hover:text-danger" : "hover:bg-canvas hover:text-ink"}`}
    >
      {children}
    </button>
  );
}
