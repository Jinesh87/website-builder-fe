import { useState } from "react";
import { Button } from "@heroui/react";
import { Check, Copy, ExternalLink, Pencil, Power, Printer, Trash2 } from "lucide-react";
import type { ProductionRelease, ReleasePage } from "../../api/production.ts";
import StatusBadge from "../accounts/StatusBadge.tsx";

const DATE = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });

/** One revision: its note, link and switches. */
export default function ReleaseRow({
  release,
  url,
  busy,
  onNote,
  onLive,
  onPage,
  onDelete,
}: {
  release: ProductionRelease;
  /** The full link on the website's address. */
  url: string;
  busy: boolean;
  onNote: () => void;
  onLive: (live: boolean) => void;
  onPage: (page: ReleasePage) => void;
  onDelete: () => void;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-semibold text-ink">{release.revision}</span>
          <StatusBadge tone={release.live ? "good" : "quiet"}>{release.live ? "Live" : "Off"}</StatusBadge>
          {release.note ? <span className="text-ink-body">{release.note}</span> : <span className="text-ink-muted">No note</span>}
          <button type="button" onClick={onNote} className="text-ink-muted hover:text-ink" aria-label={`Change the note of ${release.revision}`}>
            <Pencil className="size-3.5" aria-hidden />
          </button>
        </p>
        <p className="mt-0.5 text-xs text-ink-muted">
          {release.panelCount} panels · {DATE.format(new Date(release.createdAt))}
          {release.uploadedBy ? ` · by ${release.uploadedBy}` : ""}
        </p>
        {/* Older releases could open the extension's 3D viewer; new ones always open the installer page. */}
        {release.page === "viewer" && (
          <p className="mt-1 text-xs text-ink-muted">
            Labels open the 3D viewer.{" "}
            <button type="button" disabled={busy} onClick={() => onPage("installer")} className="font-medium text-primary hover:underline">
              Open the installer page instead
            </button>
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {release.live ? (
          <>
            <Button size="sm" variant="ghost" onPress={() => void copy()}>
              {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
              {copied ? "Copied" : "Copy link"}
            </Button>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-ink hover:bg-canvas"
            >
              <ExternalLink className="size-4" aria-hidden /> Open
            </a>
            <a
              href={`${url}?labels=1`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-ink hover:bg-canvas"
            >
              <Printer className="size-4" aria-hidden /> Print labels
            </a>
            <Button size="sm" variant="ghost" isDisabled={busy} onPress={() => onLive(false)}>
              <Power className="size-4" aria-hidden /> Turn off
            </Button>
          </>
        ) : (
          <>
            <Button size="sm" variant="ghost" isDisabled={busy} onPress={() => onLive(true)}>
              <Power className="size-4" aria-hidden /> Turn on
            </Button>
            <Button size="sm" variant="ghost" isDisabled={busy} onPress={onDelete} className="text-danger">
              <Trash2 className="size-4" aria-hidden /> Delete
            </Button>
          </>
        )}
      </div>
    </li>
  );
}
