type Tone = "good" | "wait" | "late" | "quiet";

const TONE: Record<Tone, string> = {
  good: "bg-emerald-50 text-emerald-700",
  wait: "bg-amber-50 text-amber-800",
  late: "bg-red-50 text-red-700",
  quiet: "bg-canvas text-ink-muted",
};

/** A small coloured word for the state of a bill or quotation. */
export default function StatusBadge({ tone, children }: { tone: Tone; children: string }) {
  return <span className={`inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${TONE[tone]}`}>{children}</span>;
}
