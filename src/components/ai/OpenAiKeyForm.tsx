import { useState } from "react";
import { Button } from "@heroui/react";
import { KeyRound } from "lucide-react";
import type { ClientAiKey } from "../../api/ai-key.ts";
import { errorMessage } from "../../api/http.ts";
import FormAlert from "../ui/FormAlert.tsx";
import TextInput from "../ui/TextInput.tsx";

type Props = {
  value: ClientAiKey;
  onSave: (apiKey: string) => Promise<ClientAiKey>;
  onRemove: () => Promise<ClientAiKey>;
  onChange: (value: ClientAiKey) => void;
  /** "your" for the company itself, "this company's" for a Super Admin. */
  whose?: string;
};

type Feedback = { status: "success" | "danger"; message: string } | null;

/** Paste, replace or remove an OpenAI key. Shared by Account settings and the Super Admin client page. */
export default function OpenAiKeyForm({ value, onSave, onRemove, onChange, whose = "your" }: Props) {
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState<"save" | "remove" | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const showInput = !value.hasKey || editing;

  async function run(kind: "save" | "remove") {
    setBusy(kind);
    setFeedback(null);
    try {
      const next = kind === "save" ? await onSave(draft.trim()) : await onRemove();
      onChange(next);
      setDraft("");
      setEditing(false);
      setFeedback({
        status: "success",
        message:
          kind === "save"
            ? "Key checked with OpenAI and saved. AI now uses this key, so it doesn't use connects."
            : "Key removed. AI goes back to the platform key and uses connects.",
      });
    } catch (err) {
      setFeedback({ status: "danger", message: errorMessage(err) });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-4">
      {value.hasKey && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-canvas px-4 py-3">
          <KeyRound className="size-4 shrink-0 text-ink-muted" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="font-mono text-sm text-ink">{value.maskedKey}</p>
            {value.updatedAt && (
              <p className="text-xs text-ink-muted">Saved {new Date(value.updatedAt).toLocaleString()}</p>
            )}
          </div>
          {!editing && (
            <Button size="sm" variant="outline" isDisabled={busy !== null} onPress={() => setEditing(true)}>
              Replace
            </Button>
          )}
          <Button size="sm" variant="danger-soft" isPending={busy === "remove"} isDisabled={busy !== null} onPress={() => void run("remove")}>
            Remove
          </Button>
        </div>
      )}

      {showInput && (
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (draft.trim()) void run("save");
          }}
        >
          <TextInput
            label={value.hasKey ? "New OpenAI key" : "OpenAI key"}
            name="openaiApiKey"
            type="password"
            autoComplete="off"
            placeholder="sk-..."
            value={draft}
            onChange={setDraft}
            description="Create one at platform.openai.com → API keys. We check it with OpenAI, store it encrypted, and never show it again."
          />
          <div className="flex gap-2">
            <Button type="submit" isPending={busy === "save"} isDisabled={!draft.trim() || busy !== null}>
              Save key
            </Button>
            {editing && (
              <Button variant="ghost" isDisabled={busy !== null} onPress={() => {
                  setEditing(false);
                  setDraft("");
                }}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      )}

      {feedback && <FormAlert status={feedback.status}>{feedback.message}</FormAlert>}
      {!value.hasKey && !feedback && (
        <p className="text-xs text-ink-muted">Until a key is saved, AI uses the platform key and {whose} connects.</p>
      )}
    </div>
  );
}
