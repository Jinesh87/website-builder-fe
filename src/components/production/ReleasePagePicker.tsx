import { Box, Smartphone } from "lucide-react";
import type { ReleasePage } from "../../api/production.ts";

const OPTIONS: { value: ReleasePage; label: string; hint: string; Icon: typeof Box }[] = [
  {
    value: "installer",
    label: "Our installer page",
    hint: "A simple phone page: panel name, size, material and cabinet, with a button to open the 3D view.",
    Icon: Smartphone,
  },
  { value: "viewer", label: "Their 3D viewer", hint: "Straight to the extension's own 3D viewer, as it was exported.", Icon: Box },
];

/** What a scanned label opens. Cards in the upload dialog; a compact switch on each revision. */
export default function ReleasePagePicker({
  value,
  onChange,
  compact = false,
  disabled = false,
}: {
  value: ReleasePage;
  onChange: (page: ReleasePage) => void;
  compact?: boolean;
  disabled?: boolean;
}) {
  if (compact) {
    return (
      <span role="radiogroup" aria-label="Labels open" className="inline-flex items-center gap-1 text-xs text-ink-muted">
        Labels open:
        <span className="inline-flex rounded-md border border-line p-0.5">
          {OPTIONS.map(({ value: option, Icon }) => (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={value === option}
              disabled={disabled}
              onClick={() => value !== option && onChange(option)}
              className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-medium ${
                value === option ? "bg-brand text-white" : "text-ink-body hover:bg-canvas"
              } disabled:opacity-60`}
            >
              <Icon className="size-3" aria-hidden />
              {option === "installer" ? "Installer page" : "3D viewer"}
            </button>
          ))}
        </span>
      </span>
    );
  }
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium text-ink">When an installer scans a label, open</legend>
      <div role="radiogroup" className="grid gap-2 sm:grid-cols-2">
        {OPTIONS.map(({ value: option, label, hint, Icon }) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={value === option}
            onClick={() => onChange(option)}
            className={`rounded-lg border p-3 text-left transition ${
              value === option ? "border-brand bg-brand-soft ring-1 ring-brand" : "border-line hover:bg-canvas"
            }`}
          >
            <span className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Icon className="size-4" aria-hidden /> {label}
            </span>
            <span className="mt-1 block text-xs text-ink-muted">{hint}</span>
          </button>
        ))}
      </div>
      <p className="mt-1.5 text-xs text-ink-muted">You can switch this on the revision any time; printed labels keep working.</p>
    </fieldset>
  );
}
