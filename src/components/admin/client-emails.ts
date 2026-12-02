import { validateEmail } from "../../auth/validation.ts";

/** The main email plus at most 10 more, all typed in the one Email box. */
export const MAX_CLIENT_EMAILS = 11;

/** "a@x.com, b@y.com" (commas, semicolons, spaces or new lines) -> ["a@x.com", "b@y.com"], lower-case. */
export function splitEmails(text: string): string[] {
  return text
    .split(/[\s,;]+/)
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

/** The box's text for a saved client: main email first, then the others. */
export function joinEmails(main: string | null | undefined, others: string[] | undefined): string {
  return [main ?? "", ...(others ?? [])].filter(Boolean).join(", ");
}

/** First problem with the Email box, or undefined. `required`: the client logs in with the first email. */
export function validateEmails(text: string, required: boolean): string | undefined {
  const emails = splitEmails(text);
  if (emails.length === 0) return required ? validateEmail("") : undefined;
  if (emails.length > MAX_CLIENT_EMAILS) return `Add at most ${MAX_CLIENT_EMAILS} emails`;
  const seen = new Set<string>();
  for (const email of emails) {
    const problem = validateEmail(email);
    if (problem) return emails.length > 1 ? `"${email}": ${problem.toLowerCase()}` : problem;
    if (seen.has(email)) return `"${email}" is added twice`;
    seen.add(email);
  }
  return undefined;
}

/** What the API saves: the first email is the main one, the rest are the client's other emails. */
export function toEmailFields(text: string): { email: string; otherEmails: string[] } {
  const [email = "", ...otherEmails] = splitEmails(text);
  return { email, otherEmails };
}
