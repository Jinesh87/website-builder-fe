import { useState } from "react";
import { Button } from "@heroui/react";
import { crmApi, type Lead, type LoggedKind } from "../../api/crm.ts";
import { errorMessage } from "../../api/http.ts";
import { LOG_KINDS } from "./lead-labels.ts";

/** Logs a call, meeting, WhatsApp message, email or note on the lead. */
export default function LeadActivityForm({ lead, onSaved, onError }: { lead: Lead; onSaved: (lead: Lead) => void; onError: (message: string) => void }) {
  const [kind, setKind] = useState<LoggedKind>("CALL");
  const [body, setBody] = useState("");
  const [saving, setSaving] = useState(false);
  const placeholder = kind === "NOTE" ? "Write a note for your team…" : kind === "MEETING" ? "Where you met and what was agreed…" : "What did you talk about? What's next?";

  async function save() {
    if (!body.trim()) return onError("Write what happened first.");
    setSaving(true);
    try {
      onSaved(await crmApi.log(lead.id, { kind, body: body.trim() }));
      setBody("");
    } catch (err) {
      onError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-xl border border-line bg-canvas/50 p-3">
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="What happened">
        {LOG_KINDS.map((item) => (
          <button
            key={item.value}
            type="button"
            role="radio"
            aria-checked={kind === item.value}
            onClick={() => setKind(item.value)}
            className={`rounded-full border px-3 py-1 text-xs font-medium ${kind === item.value ? "border-ink bg-ink text-white" : "border-line bg-surface text-ink"}`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <textarea
        value={body}
        onChange={(event) => setBody(event.target.value)}
        rows={3}
        maxLength={5000}
        placeholder={placeholder}
        aria-label="What happened"
        className="mt-2 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink"
      />
      <div className="mt-2 flex items-center justify-between gap-2">
        <p className="text-xs text-ink-muted">{lead.stage === "NEW" && kind !== "NOTE" ? "Saving this moves the lead to Contacted." : "Saved in the lead's history."}</p>
        <Button size="sm" onPress={save} isPending={saving} isDisabled={!body.trim()}>
          Save
        </Button>
      </div>
    </div>
  );
}
