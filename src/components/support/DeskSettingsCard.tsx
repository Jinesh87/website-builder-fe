import { useEffect, useState } from "react";
import { Button, Label, Spinner, Switch, toast } from "@heroui/react";
import { Trash2 } from "lucide-react";
import { ApiError, errorMessage } from "../../api/http.ts";
import { supportApi, type DeskSettings } from "../../api/support.ts";
import FormAlert from "../ui/FormAlert.tsx";
import TextInput from "../ui/TextInput.tsx";

/** One website's help desk: on/off, ticket number prefix and the categories visitors pick from. */
export default function DeskSettingsCard({ website, onChanged }: { website: { id: string; name: string }; onChanged: () => void }) {
  const [desk, setDesk] = useState<DeskSettings | null>(null);
  const [prefix, setPrefix] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [prefixError, setPrefixError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supportApi
      .desk(website.id)
      .then((loaded) => {
        setDesk(loaded);
        setPrefix(loaded.ticketPrefix);
      })
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [website.id]);

  async function run(action: () => Promise<DeskSettings>, done?: string) {
    setBusy(true);
    setError(null);
    setPrefixError(undefined);
    try {
      const saved = await action();
      setDesk(saved);
      setPrefix(saved.ticketPrefix);
      if (done) toast.success(done);
      return true;
    } catch (err) {
      if (err instanceof ApiError) setPrefixError(err.fieldErrors().ticketPrefix);
      setError(errorMessage(err));
      return false;
    } finally {
      setBusy(false);
    }
  }

  if (!desk) {
    return (
      <section className="rounded-xl border border-line bg-surface p-5">
        <h3 className="font-semibold text-ink">{website.name}</h3>
        <div className="mt-3">{error ? <FormAlert status="danger">{error}</FormAlert> : <Spinner size="sm" aria-label="Loading" />}</div>
      </section>
    );
  }

  const toggle = (enabled: boolean) =>
    void run(() => supportApi.saveDesk(website.id, { enabled, ticketPrefix: desk.ticketPrefix }), enabled ? "Tickets turned on" : "Tickets turned off").then(
      (ok) => ok && onChanged(),
    );

  return (
    <section className="rounded-xl border border-line bg-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="font-semibold text-ink">{website.name}</h3>
          <p className="mt-1 max-w-xl text-sm text-ink-muted">
            {desk.enabled
              ? "Visitors can raise tickets, then sign in at /support/tickets with a code we email them to follow their tickets. Add a Support section to a page so they can find the form."
              : "Turn on to let visitors raise tickets. Visitors also get sign-in and an account page to follow their tickets."}
          </p>
        </div>
        <Switch isSelected={desk.enabled} onChange={toggle} isDisabled={busy}>
          <Switch.Content>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            <Label className="text-sm">{desk.enabled ? "On" : "Off"}</Label>
          </Switch.Content>
        </Switch>
      </div>

      {error && (
        <div className="mt-4">
          <FormAlert status="danger">{error}</FormAlert>
        </div>
      )}

      <div className="mt-5 grid gap-6 md:grid-cols-2">
        <form
          className="flex items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            void run(() => supportApi.saveDesk(website.id, { enabled: desk.enabled, ticketPrefix: prefix.trim() }), "Saved");
          }}
        >
          <div className="flex-1">
            <TextInput
              label="Ticket number prefix"
              name={`prefix-${website.id}`}
              value={prefix}
              onChange={setPrefix}
              error={prefixError}
              description={`Tickets are numbered like ${(prefix.trim() || desk.ticketPrefix).toUpperCase()}-1001.`}
            />
          </div>
          <Button type="submit" variant="outline" isDisabled={busy || prefix.trim().toUpperCase() === desk.ticketPrefix} className="mb-6">
            Save
          </Button>
        </form>

        <div>
          <p className="text-sm font-medium text-ink">Categories</p>
          <p className="text-xs text-ink-muted">Visitors pick one when raising a ticket (optional for them).</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {desk.categories.map((category) => (
              <li key={category.id} className="flex items-center gap-1 rounded-full bg-canvas py-1 pr-1 pl-3 text-sm text-ink-body">
                {category.name}
                <button
                  type="button"
                  aria-label={`Remove ${category.name}`}
                  disabled={busy}
                  onClick={() => void run(() => supportApi.removeCategory(website.id, category.id))}
                  className="grid size-6 place-items-center rounded-full text-ink-muted hover:bg-line hover:text-ed-danger"
                >
                  <Trash2 className="size-3.5" aria-hidden />
                </button>
              </li>
            ))}
            {desk.categories.length === 0 && <li className="text-sm text-ink-muted">No categories yet.</li>}
          </ul>
          <form
            className="mt-3 flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (!newCategory.trim()) return;
              void run(() => supportApi.addCategory(website.id, newCategory.trim())).then((ok) => ok && setNewCategory(""));
            }}
          >
            <input
              aria-label="New category"
              value={newCategory}
              onChange={(event) => setNewCategory(event.target.value)}
              maxLength={60}
              placeholder="e.g. Billing"
              className="h-9 flex-1 rounded-lg border border-ed-border bg-surface px-3 text-sm focus:border-ed-accent focus:ring-2 focus:ring-ed-accent/15 focus:outline-none"
            />
            <Button type="submit" size="sm" variant="outline" isDisabled={busy || !newCategory.trim()}>
              Add
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}
