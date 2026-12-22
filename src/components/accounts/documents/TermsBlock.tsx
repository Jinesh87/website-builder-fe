/** The terms of an invoice or quotation, as they print at the bottom. */
export default function TermsBlock({ terms }: { terms: string }) {
  return (
    <div className="border-t border-line px-5 py-4">
      <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">Terms and conditions</p>
      <p className="mt-1 whitespace-pre-line text-sm text-ink-body">{terms}</p>
    </div>
  );
}
