/** The package editor's "newsletter emails per month" box: empty = unlimited, a number = that many (0 = none). */

export function quotaToInput(value: number | null): string {
  return value === null ? "" : String(value);
}

/** Null = unlimited; undefined = not a valid amount. */
export function inputToQuota(text: string): number | null | undefined {
  const trimmed = text.trim();
  if (!trimmed) return null;
  const value = Number(trimmed);
  return Number.isInteger(value) && value >= 0 && value <= 10_000_000 ? value : undefined;
}

export function quotaHint(value: number | null | undefined): string {
  const tail = " Sending with the client's own Resend or Brevo account is always free and unlimited.";
  if (value === undefined) return "Enter a whole number, or leave empty for unlimited.";
  if (value === null) return `Unlimited.${tail}`;
  if (value === 0) return `No newsletter emails through the platform.${tail}`;
  return `Per website, each month.${tail}`;
}
