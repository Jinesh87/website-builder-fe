import { useEffect, useState } from "react";
import { validateEmail } from "../../auth/validation.ts";
import TextInput from "../ui/TextInput.tsx";

export const MAX_OTHER_EMAILS = 10;

/** "a@x.com, b@y.com" (commas, semicolons, spaces or new lines) -> ["a@x.com", "b@y.com"]. */
export function splitEmails(text: string): string[] {
  return text.split(/[\s,;]+/).map((email) => email.trim()).filter(Boolean);
}

/** First problem in the list, or undefined. */
export function validateOtherEmails(emails: string[], mainEmail: string): string | undefined {
  const seen = new Set([mainEmail.trim().toLowerCase()].filter(Boolean));
  const clean = cleanOtherEmails(emails);
  if (clean.length > MAX_OTHER_EMAILS) return `Add at most ${MAX_OTHER_EMAILS} emails`;
  for (const email of clean) {
    const problem = validateEmail(email);
    if (problem) return `"${email}": ${problem.toLowerCase()}`;
    if (seen.has(email)) return `"${email}" is already added`;
    seen.add(email);
  }
  return undefined;
}

/** Saved form: trimmed, lower-case, no blanks. */
export function cleanOtherEmails(emails: string[]): string[] {
  return emails.map((email) => email.trim().toLowerCase()).filter(Boolean);
}

/**
 * More emails for a client, typed in one box separated by commas. They can't log in, but they also get the
 * client's login codes and hosting emails (e.g. put the agency's own inbox here).
 */
export default function OtherEmailsField({
  emails,
  onChange,
  error,
}: {
  emails: string[];
  onChange: (emails: string[]) => void;
  error?: string;
}) {
  const [text, setText] = useState(emails.join(", "));

  // A loaded or reset client replaces the box; the admin's own typing (same list) is left as typed.
  useEffect(() => {
    if (splitEmails(text).join(",") !== emails.join(",")) setText(emails.join(", "));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [emails]);

  return (
    <TextInput
      label="Other emails (optional)"
      name="otherEmails"
      value={text}
      onChange={(value) => {
        setText(value);
        onChange(splitEmails(value));
      }}
      placeholder="accounts@example.com, owner@example.com"
      description="Separate with commas. They can't log in, but they also get this client's login codes and hosting emails."
      error={error}
    />
  );
}
