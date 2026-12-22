import { useState } from "react";
import { Button, Popover } from "@heroui/react";
import { ChevronDown, Download } from "lucide-react";
import type { AccountsApi } from "../../../api/accounts.ts";
import { REPORT_PARTS, type ReportPart } from "../../../api/accounts-books.ts";
import { errorMessage } from "../../../api/http.ts";
import { downloadBlob } from "../../../utils/download.ts";
import FormAlert from "../../ui/FormAlert.tsx";
import { CheckRow } from "../accounts-ui.tsx";

const ALL = REPORT_PARTS.map((part) => part.id);

/** Accounts → Reports: download the whole report, or only the parts ticked, as a PDF or a spreadsheet. */
export default function ReportDownload({ api, from, to }: { api: AccountsApi; from: string; to: string }) {
  const [chosen, setChosen] = useState<ReportPart[]>(ALL);
  const [busy, setBusy] = useState<"pdf" | "csv" | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const all = chosen.length === ALL.length;

  // Kept in report order, whatever order they were ticked in.
  const toggle = (id: ReportPart, on: boolean) => setChosen((current) => ALL.filter((part) => (part === id ? on : current.includes(part))));

  async function download(format: "pdf" | "csv") {
    setBusy(format);
    setProblem(null);
    try {
      const name = chosen.length === 1 ? REPORT_PARTS.find((part) => part.id === chosen[0])!.file : "accounts";
      downloadBlob(await api.reportFile({ from, to }, format, all ? undefined : chosen), `${name}-${from}-to-${to}.${format}`);
    } catch (err) {
      setProblem(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  return (
    <Popover>
      <Button size="sm" variant="outline">
        <Download className="size-4" aria-hidden /> Download <ChevronDown className="size-3.5 opacity-70" aria-hidden />
      </Button>
      <Popover.Content placement="bottom end" className="z-(--z-ed-popover) w-72 rounded-xl border border-ed-border bg-surface shadow-ed-pop">
        <Popover.Dialog aria-label="Download the report" className="space-y-3 p-4 outline-none">
          <p className="text-sm font-semibold text-ink">What to download</p>
          <div className="space-y-2">
            <CheckRow checked={all} onChange={(on) => setChosen(on ? ALL : [])}>
              All
            </CheckRow>
            <div className="space-y-2 border-l border-line pl-3">
              {REPORT_PARTS.map((part) => (
                <CheckRow key={part.id} checked={chosen.includes(part.id)} onChange={(on) => toggle(part.id, on)}>
                  {part.label}
                </CheckRow>
              ))}
            </div>
          </div>
          {chosen.length === 0 && <p className="text-xs text-ink-muted">Tick at least one to download.</p>}
          {problem && <FormAlert status="danger">{problem}</FormAlert>}
          <div className="flex gap-2 border-t border-line pt-3">
            {(["pdf", "csv"] as const).map((format) => (
              <Button
                key={format}
                size="sm"
                variant={format === "pdf" ? "primary" : "outline"}
                className="flex-1"
                onPress={() => void download(format)}
                isPending={busy === format}
                isDisabled={busy !== null || chosen.length === 0}
              >
                {format === "pdf" ? "PDF" : "Excel (CSV)"}
              </Button>
            ))}
          </div>
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  );
}
