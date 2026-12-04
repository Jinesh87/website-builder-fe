/**
 * Editor-side copy of the backend's WhatsApp template checks (whatsapp-hosting-templates.ts validateBody),
 * so problems show while typing. The backend checks again before submitting to Meta.
 */
export const MAX_BODY_LENGTH = 1024;

const PLACEHOLDER = /\{([A-Za-z]+)\}/g;

export function templateProblem(body: string, allowedKeys: string[]): string | null {
  const text = body.trim();
  if (!text) return "Enter the message text.";
  if (text.length > MAX_BODY_LENGTH) return `Keep the message under ${MAX_BODY_LENGTH} characters.`;
  const allowed = new Set(allowedKeys);
  const unknown = [...text.matchAll(PLACEHOLDER)].map((match) => match[1]!).find((key) => !allowed.has(key));
  if (unknown) return `Unknown placeholder {${unknown}}.`;
  if (/\{\{|\}\}/.test(text)) return "Use named placeholders like {name}, not {{1}}.";
  if (/^\{[A-Za-z]+\}/.test(text)) return "WhatsApp doesn't allow a placeholder at the very start. Add a word before it.";
  if (/\{[A-Za-z]+\}$/.test(text)) return "WhatsApp doesn't allow a placeholder at the very end. Add a few words after it.";
  if (/\{[A-Za-z]+\} ?\{[A-Za-z]+\}/.test(text)) return "Put some words between two placeholders.";
  return null;
}

/** The text with placeholders filled with example values. */
export function previewText(body: string, values: Record<string, string>): string {
  return body.replace(PLACEHOLDER, (match, key: string) => values[key] ?? match);
}
