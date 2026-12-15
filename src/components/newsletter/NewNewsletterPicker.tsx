import { useEffect, useState } from "react";
import { Button, Spinner } from "@heroui/react";
import { ArrowLeft, CalendarHeart, Code, FileText, Mail, Megaphone, Newspaper, Tag, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { errorMessage } from "../../api/http.ts";
import type { CampaignContent, NewsletterApi, NewsletterDesign, NewsletterTemplate } from "../../api/newsletter.ts";
import ConfirmDialog from "../ui/ConfirmDialog.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import { DESIGNS, EMPTY_CONTENT, STARTER_LINK, contentOf, designLabel } from "./newsletter-designs.ts";

const ICONS: Record<NewsletterDesign, ReactNode> = {
  newsletter: <Newspaper className="size-5" aria-hidden />,
  personal: <Mail className="size-5" aria-hidden />,
  promotion: <Tag className="size-5" aria-hidden />,
  announcement: <Megaphone className="size-5" aria-hidden />,
  event: <CalendarHeart className="size-5" aria-hidden />,
  custom: <Code className="size-5" aria-hidden />,
};

/** Choose how a new newsletter starts: one of the designs, a saved template, or blank. */
export default function NewNewsletterPicker({
  api,
  siteUrl,
  onPick,
  onCancel,
}: {
  api: NewsletterApi;
  /** Starter buttons link here until the owner changes it. */
  siteUrl: string;
  onPick: (content: CampaignContent) => void;
  onCancel: () => void;
}) {
  const [templates, setTemplates] = useState<NewsletterTemplate[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [removing, setRemoving] = useState<NewsletterTemplate | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api
      .templates()
      .then(setTemplates)
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [api]);

  const start = (source: CampaignContent) => {
    const content = contentOf(source);
    onPick({
      ...content,
      buttonUrl: content.buttonLabel?.trim() && !content.buttonUrl?.trim() ? siteUrl : content.buttonUrl,
      customHtml: content.customHtml?.replaceAll(STARTER_LINK, siteUrl) ?? "",
    });
  };

  async function remove() {
    if (!removing) return;
    setBusy(true);
    try {
      await api.removeTemplate(removing.id);
      setTemplates((list) => list?.filter((item) => item.id !== removing.id) ?? null);
      setRemoving(null);
    } catch (err) {
      setError(errorMessage(err));
      setRemoving(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <Button size="sm" variant="ghost" onPress={onCancel}>
        <ArrowLeft className="size-4" aria-hidden />
        All newsletters
      </Button>

      <section className="rounded-xl border border-line bg-surface p-6">
        <h2 className="text-base font-semibold text-ink">Pick a design</h2>
        <p className="mt-1 text-sm text-ink-body">Each starts with sample text you can change. All use your website's logo and colour.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {DESIGNS.map((design) => (
            <button
              key={design.id}
              type="button"
              onClick={() => start(design.starter)}
              className="flex flex-col items-start gap-2 rounded-xl border border-line bg-canvas p-4 text-left transition hover:border-brand hover:bg-brand-soft/40 focus-visible:outline-2 focus-visible:outline-brand"
            >
              <span className="grid size-9 place-items-center rounded-lg bg-brand-soft text-brand">{ICONS[design.id]}</span>
              <span className="font-medium text-ink">{design.label}</span>
              <span className="text-xs leading-relaxed text-ink-muted">{design.description}</span>
            </button>
          ))}
        </div>
        <Button size="sm" variant="ghost" className="mt-3" onPress={() => onPick(EMPTY_CONTENT)}>
          <FileText className="size-4" aria-hidden />
          Start blank instead
        </Button>
      </section>

      <section className="rounded-xl border border-line bg-surface p-6">
        <h2 className="text-base font-semibold text-ink">My templates</h2>
        <p className="mt-1 text-sm text-ink-body">Newsletters you saved with "Save as my template".</p>
        {error && (
          <div className="mt-3">
            <FormAlert status="danger">{error}</FormAlert>
          </div>
        )}
        {!templates ? (
          !error && <Spinner size="sm" className="mt-4" aria-label="Loading templates" />
        ) : templates.length === 0 ? (
          <p className="mt-4 text-sm text-ink-muted">None yet. Open any newsletter and press "Save as my template" to reuse it here.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line rounded-lg border border-line">
            {templates.map((template) => (
              <li key={template.id} className="flex items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-ink">{template.name}</p>
                  <p className="truncate text-xs text-ink-muted">
                    {designLabel(template.design)} · {template.subject}
                  </p>
                </div>
                <Button size="sm" variant="outline" onPress={() => start(template)}>
                  Use
                </Button>
                <Button size="sm" variant="ghost" aria-label={`Delete ${template.name}`} onPress={() => setRemoving(template)}>
                  <Trash2 className="size-4" aria-hidden />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ConfirmDialog
        isOpen={removing !== null}
        title="Delete this template?"
        subtitle={removing?.name}
        confirmLabel="Delete"
        tone="danger"
        isPending={busy}
        onConfirm={remove}
        onCancel={() => setRemoving(null)}
      >
        Newsletters already made from it aren't affected.
      </ConfirmDialog>
    </div>
  );
}
