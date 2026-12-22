import { useEffect, useState } from "react";
import { Button } from "@heroui/react";
import { History } from "lucide-react";
import { errorMessage } from "../../../api/http.ts";
import { downloadBlob } from "../../../utils/download.ts";
import { printHtml } from "../../../utils/print-html.ts";
import { formatInr, formatWhen } from "../../shop/shop-format.ts";
import CommonModal from "../../ui/AppModal.tsx";
import FormAlert from "../../ui/FormAlert.tsx";
import { Card, ListState } from "../accounts-ui.tsx";
import DocumentTable from "./DocumentTable.tsx";
import TermsBlock from "./TermsBlock.tsx";

export type VersionRow = { key: number; label: string; status?: string; totalPaise: number; replacedAt: string; replacedBy: string | null };
type Shown = Parameters<typeof DocumentTable>[0] & { terms: string | null; customer: { name: string } };

/**
 * The earlier versions of an invoice or quotation, as a list, and one of them read-only. A quotation's can also be
 * printed or saved as a PDF, as the customer got it.
 */
export default function EarlierVersions({
  text,
  versions,
  load,
  html,
  pdf,
}: {
  text: string;
  versions: VersionRow[];
  load: (key: number) => Promise<Shown>;
  html?: (key: number) => Promise<string>;
  pdf?: (key: number) => Promise<Blob>;
}) {
  const [open, setOpen] = useState<VersionRow | null>(null);
  if (versions.length === 0) return null;
  return (
    <Card title="Earlier versions" text={text}>
      <ul className="divide-y divide-line">
        {[...versions].reverse().map((row) => (
          <li key={row.key} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
            <div>
              <p className="font-medium text-ink">
                {row.label}
                {row.status && <span className="ml-2 font-normal text-ink-muted">{row.status}</span>}
              </p>
              <p className="text-ink-muted">
                Replaced {formatWhen(row.replacedAt)}
                {row.replacedBy ? ` by ${row.replacedBy}` : ""}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="tabular-nums text-ink">{formatInr(row.totalPaise)}</span>
              <Button size="sm" variant="ghost" onPress={() => setOpen(row)}>
                <History className="size-4" aria-hidden /> View
              </Button>
            </div>
          </li>
        ))}
      </ul>
      {open && <VersionModal row={open} load={load} html={html} pdf={pdf} onClose={() => setOpen(null)} />}
    </Card>
  );
}

function VersionModal({
  row,
  load,
  html,
  pdf,
  onClose,
}: {
  row: VersionRow;
  load: (key: number) => Promise<Shown>;
  html?: (key: number) => Promise<string>;
  pdf?: (key: number) => Promise<Blob>;
  onClose: () => void;
}) {
  const [shown, setShown] = useState<Shown | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    load(row.key).then(
      (next) => live && setShown(next),
      (err) => live && setError(errorMessage(err)),
    );
    return () => {
      live = false;
    };
    // Loaded once for the version opened.
  }, [row.key]);

  async function output(kind: "print" | "pdf") {
    setError(null);
    try {
      if (kind === "print" && html) printHtml(await html(row.key));
      if (kind === "pdf" && pdf) downloadBlob(await pdf(row.key), `${row.label.replace(/[^A-Za-z0-9-]+/g, "-")}.pdf`);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <CommonModal
      isOpen
      onClose={onClose}
      size="lg"
      title={row.label}
      subtitle={`Earlier version, replaced ${formatWhen(row.replacedAt)}. It can't be changed.`}
      primaryAction={html ? { label: "Print", onPress: () => void output("print") } : undefined}
      secondaryAction={pdf ? { label: "PDF", onPress: () => void output("pdf") } : { label: "Close", onPress: onClose }}
    >
      {error && <FormAlert status="danger">{error}</FormAlert>}
      {!shown && !error && <ListState error={null} loading empty={null} />}
      {shown && (
        <div className="-mx-5">
          <p className="px-5 pb-3 text-sm text-ink-body">For {shown.customer.name}</p>
          <DocumentTable {...shown} />
          {shown.terms && <TermsBlock terms={shown.terms} />}
        </div>
      )}
    </CommonModal>
  );
}
