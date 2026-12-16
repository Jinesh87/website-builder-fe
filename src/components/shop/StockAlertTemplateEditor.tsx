import { useEffect, useRef, useState } from "react";
import { Button, Checkbox, Label, Spinner, Switch, toast } from "@heroui/react";
import { Link2, Send } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import type { StockAlertTemplate, StockAlertTemplateFields, stockAlertsApi } from "../../api/stock-alerts.ts";
import CommonModal from "../ui/AppModal.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import TextInput from "../ui/TextInput.tsx";

type Api = ReturnType<typeof stockAlertsApi>;
type TextField = "subject" | "heading" | "message";

const BUY_LINK = "{{buyLink}}";
const PREVIEW_WAIT_MS = 450;
/** Emails are drawn this wide; the preview shrinks them to fit narrower columns. */
const EMAIL_WIDTH = 600;

/** One-click details for the text; the Buy link has its own button. */
const DETAILS: { tag: string; label: string }[] = [
  { tag: "{{item}}", label: "Product + option" },
  { tag: "{{productName}}", label: "Product" },
  { tag: "{{option}}", label: "Option" },
  { tag: "{{price}}", label: "Price" },
  { tag: "{{shopName}}", label: "Shop name" },
];

const FIELD_CLASS =
  "w-full rounded-lg border border-ed-border bg-surface px-3 text-sm text-ink shadow-ed-xs transition-all duration-150 hover:border-ed-border-strong focus:border-ed-accent focus:outline-none focus:ring-2 focus:ring-ed-accent/15";

/**
 * Write a back-in-stock email: subject, heading, message and the Buy button, with one-click buttons that put
 * the Buy link or product details where the cursor is, and the real email previewed beside it.
 * Editing a ready-made template saves a copy.
 */
export default function StockAlertTemplateEditor({
  api,
  template,
  inUse,
  onClose,
  onSaved,
}: {
  api: Api;
  template: StockAlertTemplate;
  /** The template is the one emails use now. */
  inUse: boolean;
  onClose: () => void;
  onSaved: (saved: StockAlertTemplate, use: boolean) => void;
}) {
  const isCopy = template.preset;
  const [name, setName] = useState(isCopy ? `My ${template.name.toLowerCase()} email` : template.name);
  const [fields, setFields] = useState<StockAlertTemplateFields>({
    subject: template.subject,
    heading: template.heading,
    message: template.message,
    buttonLabel: template.buttonLabel,
    showButton: template.showButton,
  });
  const [use, setUse] = useState(isCopy || inUse);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const refs = {
    subject: useRef<HTMLInputElement>(null),
    heading: useRef<HTMLInputElement>(null),
    message: useRef<HTMLTextAreaElement>(null),
  };
  const lastField = useRef<TextField>("message");

  const set = <K extends keyof StockAlertTemplateFields>(key: K, value: StockAlertTemplateFields[K]) =>
    setFields((current) => ({ ...current, [key]: value }));

  /** Puts `tag` at the cursor of `field` (the last one typed in by default) and keeps the cursor after it. */
  function insert(tag: string, field: TextField = lastField.current) {
    const el = refs[field].current;
    const value = fields[field];
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const before = value.slice(0, start);
    const spaced = before && !/\s$/.test(before) ? ` ${tag}` : tag;
    set(field, before + spaced + value.slice(end));
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      const caret = start + spaced.length;
      el.setSelectionRange(caret, caret);
    });
  }

  const noLink = !fields.showButton && !fields.message.includes(BUY_LINK);
  const complete = Boolean(name.trim() && fields.subject.trim() && fields.heading.trim() && fields.message.trim() && fields.buttonLabel.trim());

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const input = { name: name.trim(), ...fields };
      const saved = isCopy ? await api.createTemplate(input) : await api.updateTemplate(template.id, input);
      onSaved(saved, use);
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  async function sendTest() {
    setTesting(true);
    setError(null);
    try {
      const to = await api.sendTest(fields);
      toast.success(`Test email sent to ${to}`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setTesting(false);
    }
  }

  return (
    <CommonModal
      isOpen
      onClose={onClose}
      size="full"
      title={isCopy ? `New template from “${template.name}”` : "Edit template"}
      subtitle="Product photo, price and the one-time note are added for you."
      primaryAction={{ label: "Save template", onPress: save, isPending: saving, isDisabled: !complete || saving }}
      secondaryAction={{ label: "Cancel", onPress: onClose }}
    >
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          {error && <FormAlert status="danger">{error}</FormAlert>}
          <TextInput label="Template name" name="alert-template-name" value={name} onChange={setName} isRequired description="Only you see this." />

          <div>
            <label htmlFor="alert-subject" className="mb-1 block text-sm font-medium text-ink">Subject</label>
            <input
              id="alert-subject"
              ref={refs.subject}
              value={fields.subject}
              maxLength={200}
              onChange={(e) => set("subject", e.target.value)}
              onFocus={() => (lastField.current = "subject")}
              className={`h-9 ${FIELD_CLASS}`}
            />
          </div>
          <div>
            <label htmlFor="alert-heading" className="mb-1 block text-sm font-medium text-ink">Heading</label>
            <input
              id="alert-heading"
              ref={refs.heading}
              value={fields.heading}
              maxLength={160}
              onChange={(e) => set("heading", e.target.value)}
              onFocus={() => (lastField.current = "heading")}
              className={`h-9 ${FIELD_CLASS}`}
            />
          </div>
          <div>
            <label htmlFor="alert-message" className="mb-1 block text-sm font-medium text-ink">Message</label>
            <textarea
              id="alert-message"
              ref={refs.message}
              value={fields.message}
              rows={7}
              maxLength={2000}
              onChange={(e) => set("message", e.target.value)}
              onFocus={() => (lastField.current = "message")}
              className={`resize-y p-3 ${FIELD_CLASS}`}
            />
            <p className="mt-1 text-xs text-ink-muted">Leave a blank line to start a new paragraph.</p>
          </div>

          <div className="rounded-lg border border-line bg-canvas/60 p-3">
            <p className="text-xs font-medium text-ink">Add with one click</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => insert(BUY_LINK, "message")}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3 py-1 text-xs font-medium text-white hover:bg-brand/90"
              >
                <Link2 className="size-3.5" aria-hidden />
                Buy link
              </button>
              {DETAILS.map((detail) => (
                <button
                  key={detail.tag}
                  type="button"
                  onClick={() => insert(detail.tag)}
                  className="rounded-full border border-line bg-surface px-3 py-1 text-xs text-ink hover:border-brand hover:text-brand"
                >
                  {detail.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-ink-muted">
              The Buy link goes into the message as a clickable “{fields.buttonLabel.trim() || "Buy now"}” link to the product. Details go where your cursor is.
            </p>
          </div>

          <div className="space-y-3 rounded-lg border border-line p-3">
            <Switch isSelected={fields.showButton} onChange={(next) => set("showButton", next)}>
              <Switch.Content>
                <Switch.Control>
                  <Switch.Thumb />
                </Switch.Control>
                <Label className="text-sm text-ink">Show the Buy button</Label>
              </Switch.Content>
            </Switch>
            <TextInput
              label="Button and link text"
              name="alert-button-label"
              value={fields.buttonLabel}
              onChange={(value) => set("buttonLabel", value)}
              isRequired
            />
            {noLink && <p className="text-xs text-ink-muted">This email has no Buy link or button. That’s fine if you want it that way.</p>}
          </div>

          <Checkbox isSelected={use} onChange={setUse}>
            <Checkbox.Content>
              <Checkbox.Control>
                <Checkbox.Indicator />
              </Checkbox.Control>
              <Label className="text-sm text-ink">Use this template for back-in-stock emails</Label>
            </Checkbox.Content>
          </Checkbox>
        </div>

        <div className="space-y-3">
          <AlertPreview api={api} fields={fields} />
          <Button size="sm" variant="outline" onPress={() => void sendTest()} isDisabled={testing || !complete}>
            <Send className="size-3.5" aria-hidden />
            {testing ? "Sending…" : "Send me a test email"}
          </Button>
        </div>
      </div>
    </CommonModal>
  );
}

/** The email as shoppers get it, drawn by the server with one of the shop's products, in a sandboxed frame. */
export function AlertPreview({ api, fields, height = 560 }: { api: Api; fields: StockAlertTemplateFields; height?: number }) {
  const [email, setEmail] = useState<{ subject: string; html: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [scale, setScale] = useState(1);
  const box = useRef<HTMLDivElement>(null);
  const key = JSON.stringify(fields);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / EMAIL_WIDTH)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let live = true;
    setLoading(true);
    const timer = setTimeout(() => {
      api
        .preview(JSON.parse(key) as StockAlertTemplateFields)
        .then((next) => {
          if (!live) return;
          setEmail(next);
          setError(null);
        })
        .catch((err: unknown) => live && setError(errorMessage(err)))
        .finally(() => live && setLoading(false));
    }, PREVIEW_WAIT_MS);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [api, key]);

  return (
    <div className="rounded-xl border border-line bg-[#f3f4f6] p-3">
      <div className="mb-2 flex items-center justify-between gap-2 px-1">
        <p className="truncate text-xs text-ink-muted">
          <span className="font-medium text-ink">Subject:</span> {email?.subject ?? "…"}
        </p>
        {loading && <Spinner size="sm" aria-label="Updating preview" />}
      </div>
      {error && <p className="px-1 pb-2 text-xs text-red-700">{error}</p>}
      <div ref={box} style={{ height }} className="overflow-hidden rounded-lg border border-[#e3e5ea] bg-white">
        {email ? (
          <iframe
            title="Email preview"
            sandbox=""
            srcDoc={email.html}
            style={{ width: EMAIL_WIDTH, height: height / scale, transform: `scale(${scale})`, transformOrigin: "0 0" }}
            className="block border-0"
          />
        ) : (
          <div className="grid h-full place-items-center">
            <Spinner aria-label="Loading preview" />
          </div>
        )}
      </div>
    </div>
  );
}
