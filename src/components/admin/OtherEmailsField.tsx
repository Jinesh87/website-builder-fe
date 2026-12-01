import { Button } from "@heroui/react";
import { Plus, Trash2 } from "lucide-react";
import { validateEmail } from "../../auth/validation.ts";
import TextInput from "../ui/TextInput.tsx";

export const MAX_OTHER_EMAILS = 10;

/** First problem in the list, or undefined. Blank rows are ignored (they are dropped on save). */
export function validateOtherEmails(emails: string[], mainEmail: string): string | undefined {
  const seen = new Set([mainEmail.trim().toLowerCase()].filter(Boolean));
  for (const [index, raw] of emails.entries()) {
    const email = raw.trim().toLowerCase();
    if (!email) continue;
    const problem = validateEmail(email);
    if (problem) return `Email ${index + 1}: ${problem.toLowerCase()}`;
    if (seen.has(email)) return `Email ${index + 1} is already added`;
    seen.add(email);
  }
  return undefined;
}

/** Saved form: trimmed, lower-case, no blanks. */
export function cleanOtherEmails(emails: string[]): string[] {
  return emails.map((email) => email.trim().toLowerCase()).filter(Boolean);
}

/** More contact emails for a client. They are not logins; the main email above stays the login/contact email. */
export default function OtherEmailsField({
  emails,
  onChange,
  error,
}: {
  emails: string[];
  onChange: (emails: string[]) => void;
  error?: string;
}) {
  const setAt = (index: number, value: string) => onChange(emails.map((email, i) => (i === index ? value : email)));
  const removeAt = (index: number) => onChange(emails.filter((_, i) => i !== index));

  return (
    <div className="grid gap-2">
      <div>
        <p className="text-sm font-medium text-ink">Other emails (optional)</p>
        <p className="text-xs text-ink-muted">More email addresses for this client, e.g. accounts or a second owner. They can't log in with these.</p>
      </div>
      {emails.map((email, index) => (
        <div key={index} className="flex items-end gap-2">
          <div className="min-w-0 flex-1">
            <TextInput
              label={`Email ${index + 1}`}
              name={`otherEmail${index}`}
              type="email"
              value={email}
              onChange={(value) => setAt(index, value)}
              autoFocus={index === emails.length - 1 && email === ""}
            />
          </div>
          <Button isIconOnly variant="ghost" aria-label={`Remove email ${index + 1}`} onPress={() => removeAt(index)}>
            <Trash2 className="size-4" aria-hidden />
          </Button>
        </div>
      ))}
      {error && <p className="text-xs text-red-600">{error}</p>}
      {emails.length < MAX_OTHER_EMAILS && (
        <div>
          <Button size="sm" variant="outline" onPress={() => onChange([...emails, ""])}>
            <Plus className="size-4" aria-hidden /> Add email
          </Button>
        </div>
      )}
    </div>
  );
}
