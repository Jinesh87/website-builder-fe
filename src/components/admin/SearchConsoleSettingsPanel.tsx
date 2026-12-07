import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button, Chip, Label, Spinner, Switch } from "@heroui/react";
import { Check, Copy, FileKey, Search } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import { adminSearchConsoleApi, type SearchConsoleSettingsResponse } from "../../api/admin-search-console.ts";
import FormAlert from "../ui/FormAlert.tsx";
import TextInput from "../ui/TextInput.tsx";

type Feedback = { status: "success" | "danger"; message: string } | null;

export function SearchConsoleStatusChip({ data }: { data: SearchConsoleSettingsResponse }) {
  if (!data.settings.configured) return <Chip color="warning">Not connected</Chip>;
  return <Chip color="success">Connected</Chip>;
}

/** Settings → Google Search: upload the service account key and pick the property; changes apply at once. */
export default function SearchConsoleSettingsPanel({ onLoaded }: { onLoaded?: (data: SearchConsoleSettingsResponse) => void }) {
  const [data, setData] = useState<SearchConsoleSettingsResponse | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [keyText, setKeyText] = useState("");
  const [keyName, setKeyName] = useState<string | null>(null);
  const [property, setProperty] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [copied, setCopied] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  function apply(next: SearchConsoleSettingsResponse) {
    setData(next);
    setProperty(next.settings.platformProperty ?? "");
    setKeyText("");
    setKeyName(null);
    onLoaded?.(next);
  }

  useEffect(() => {
    adminSearchConsoleApi.get().then(apply, (error: unknown) => setLoadError(errorMessage(error)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function pickFile(file: File | undefined) {
    if (!file) return;
    setKeyText(await file.text());
    setKeyName(file.name);
  }

  async function run(action: () => Promise<SearchConsoleSettingsResponse>, done: string) {
    setBusy(true);
    setFeedback(null);
    try {
      apply(await action());
      setFeedback({ status: "success", message: done });
    } catch (error) {
      setFeedback({ status: "danger", message: errorMessage(error) });
    } finally {
      setBusy(false);
    }
  }

  function save(event: FormEvent) {
    event.preventDefault();
    void run(() => adminSearchConsoleApi.save({ serviceAccountJson: keyText, platformProperty: property }), "Saved. Analytics now uses this key.");
  }

  if (loadError) return <FormAlert status="danger">{loadError}</FormAlert>;
  if (!data) return <div className="grid place-items-center py-20"><Spinner aria-label="Loading Google Search settings" /></div>;

  const { settings, properties } = data;
  const copy = () => settings.clientEmail && navigator.clipboard.writeText(settings.clientEmail).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 2000); });

  return (
    <form onSubmit={save} noValidate className="max-w-3xl rounded-xl border border-line bg-surface p-6 shadow-xs">
      <div className="flex items-center justify-between border-b border-line pb-4">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-ink"><Search className="size-4 text-brand" aria-hidden /> Google Search Console</h2>
          <p className="mt-0.5 text-xs text-ink-muted">The Google key behind every website's Analytics page: clicks, impressions, CTR, position, keywords and pages.</p>
        </div>
        <SearchConsoleStatusChip data={data} />
      </div>

      <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-[11rem_1fr]">
        <dt className="text-ink-muted">Robot email</dt>
        <dd className="flex flex-wrap items-center gap-2">
          {settings.clientEmail ? (
            <>
              <code className="break-all text-xs text-ink">{settings.clientEmail}</code>
              <button type="button" onClick={copy} className="inline-flex items-center gap-1 rounded-md border border-line px-2 py-0.5 text-xs text-ink hover:bg-canvas">
                {copied ? <Check className="size-3.5 text-green-600" aria-hidden /> : <Copy className="size-3.5" aria-hidden />} {copied ? "Copied" : "Copy"}
              </button>
            </>
          ) : (
            <span className="text-ink-muted">No key yet</span>
          )}
        </dd>
        <dt className="text-ink-muted">Key saved in</dt>
        <dd className="text-ink">{settings.source === "settings" ? "These settings" : settings.source === "env" ? "Server .env file" : "Nowhere yet"}</dd>
        <dt className="text-ink-muted">Can read</dt>
        <dd className="text-ink">{properties.length ? properties.join(", ") : <span className="text-ink-muted">No Search Console properties yet: add the robot email as a user there.</span>}</dd>
      </dl>

      <div className="mt-6 border-t border-line pt-5">
        <Switch
          isSelected={settings.sampleDataEnabled}
          isDisabled={busy}
          onChange={(on: boolean) =>
            void run(
              () => adminSearchConsoleApi.save({ sampleDataEnabled: on, platformProperty: settings.platformProperty ?? "" }),
              on ? "Sample data is on. Websites without Google data show sample numbers, marked as sample." : "Sample data is off. Only real Google numbers are shown.",
            )
          }
        >
          <Switch.Content>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            <Label className="text-sm font-medium text-ink">Show sample data until real data arrives</Label>
          </Switch.Content>
        </Switch>
        <p className="mt-1 text-xs text-ink-muted">
          On by default. A website with no Google numbers yet shows sample numbers, clearly marked &quot;Sample data&quot;. Customers can press &quot;Clear sample data&quot; on Analytics. As soon as Google has real numbers, those replace the sample automatically.
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-4 border-t border-line pt-5">
        <div>
          <p className="text-sm font-medium text-ink">{settings.configured ? "Replace the key (optional)" : "Google key file"}</p>
          <p className="mt-0.5 text-xs text-ink-muted">Google Cloud → IAM → Service accounts → Keys → Add key → JSON. It's stored encrypted and never shown again.</p>
          <input ref={fileInput} type="file" accept=".json,application/json" className="hidden" onChange={(event) => void pickFile(event.target.files?.[0])} />
          <button type="button" onClick={() => fileInput.current?.click()} className="mt-2 inline-flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm text-ink hover:bg-canvas">
            <FileKey className="size-4" aria-hidden /> {keyName ?? "Choose .json key file"}
          </button>
        </div>
        <TextInput
          label="Platform property (optional)"
          name="platformProperty"
          value={property}
          onChange={setProperty}
          placeholder="sc-domain:bytezoraai.com"
          description="The Search Console property that covers every website on our address. Leave empty to detect it."
        />
      </div>

      {feedback && <div className="mt-5"><FormAlert status={feedback.status}>{feedback.message}</FormAlert></div>}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button type="submit" isDisabled={busy}>{busy ? "Checking with Google…" : "Save"}</Button>
        {settings.source === "settings" && (
          <Button type="button" variant="danger-soft" isDisabled={busy} onPress={() => window.confirm("Remove the saved Google key? Analytics stops until a key is added again.") && void run(adminSearchConsoleApi.remove, "Key removed.")}>
            Remove key
          </Button>
        )}
      </div>
    </form>
  );
}
