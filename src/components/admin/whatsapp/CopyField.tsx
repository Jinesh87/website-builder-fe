import { useState } from "react";
import { Button } from "@heroui/react";
import { Check, Copy } from "lucide-react";

/** A read-only value with a Copy button, e.g. a webhook URL. */
export default function CopyField({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-1.5">
      <span className="text-[11px] font-semibold text-ink">{label}</span>
      <div className="flex items-center gap-2">
        <code className="min-w-0 flex-1 truncate rounded-lg border border-line bg-canvas px-3 py-2 font-mono text-[11px] text-ink select-all">
          {value}
        </code>
        <Button size="sm" variant="outline" onPress={() => void copy()} className="shrink-0">
          {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
    </div>
  );
}
