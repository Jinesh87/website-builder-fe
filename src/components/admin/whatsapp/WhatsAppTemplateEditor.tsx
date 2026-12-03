import { useRef, useState } from "react";
import { Button } from "@heroui/react";
import { adminWhatsAppApi, type WhatsAppConfig, type WhatsAppTemplate } from "../../../api/admin-whatsapp.ts";
import { errorMessage } from "../../../api/http.ts";
import FormAlert from "../../ui/FormAlert.tsx";
import { MAX_BODY_LENGTH, previewText, templateProblem } from "./whatsapp-template-text.ts";

/**
 * Edits one notice's WhatsApp text. Saving submits it to Meta as a new version; the text that's live now
 * keeps sending until Meta approves the new one.
 */
export default function WhatsAppTemplateEditor({
  template,
  onSaved,
  onCancel,
}: {
  template: WhatsAppTemplate;
  onSaved: (config: WhatsAppConfig) => void;
  onCancel: () => void;
}) {
  const [body, setBody] = useState(template.latest.body);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);

  const keys = template.placeholders.map((item) => item.key);
  const problem = templateProblem(body, keys);
  const unchanged = body.trim() === template.latest.body.trim();
  const examples = Object.fromEntries(template.placeholders.map((item) => [item.key, item.example]));

  function insert(key: string) {
    const element = textarea.current;
    const token = `{${key}}`;
    if (!element) return setBody((current) => current + token);
    const start = element.selectionStart;
    const end = element.selectionEnd;
    setBody((current) => current.slice(0, start) + token + current.slice(end));
    requestAnimationFrame(() => {
      element.focus();
      element.setSelectionRange(start + token.length, start + token.length);
    });
  }

  async function save() {
    setSaving(true);
    setError(null);
    try {
      onSaved(await adminWhatsAppApi.editTemplate(template.kind, body));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-3 flex flex-col gap-3">
      <div className="flex flex-wrap gap-1.5">
        {template.placeholders.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => insert(item.key)}
            title={item.label}
            className="rounded-md border border-line bg-surface px-2 py-1 font-mono text-[11px] text-ink-body hover:border-brand hover:text-brand"
          >
            {`{${item.key}}`}
          </button>
        ))}
      </div>
      <textarea
        ref={textarea}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        rows={6}
        maxLength={MAX_BODY_LENGTH + 100}
        aria-label={`${template.label} message`}
        className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
      />
      <div className="flex items-center justify-between text-[11px] text-ink-muted">
        <span>{problem ?? "Click a placeholder to insert it. Each is filled from the notice when it's sent."}</span>
        <span className={body.trim().length > MAX_BODY_LENGTH ? "text-danger" : undefined}>
          {body.trim().length}/{MAX_BODY_LENGTH}
        </span>
      </div>
      <div className="rounded-lg border border-line bg-[#e7fbe8] p-3">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Preview</p>
        <p className="mt-1 whitespace-pre-line text-sm text-ink">{previewText(body, examples)}</p>
        <p className="mt-2 text-xs font-medium text-brand">Open hosting ↗</p>
      </div>
      {error && <FormAlert status="danger">{error}</FormAlert>}
      <p className="text-[11px] text-ink-muted">
        Saving sends this text to Meta for review as a new version (usually minutes, up to a day). Until it's approved,
        the current text keeps sending.
      </p>
      <div className="flex gap-2">
        <Button size="sm" isPending={saving} isDisabled={Boolean(problem) || unchanged} onPress={() => void save()}>
          Submit to Meta
        </Button>
        <Button size="sm" variant="ghost" isDisabled={saving} onPress={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
