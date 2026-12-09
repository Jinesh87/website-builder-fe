import { Button, Spinner } from "@heroui/react";
import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import { errorMessage } from "../../api/http.ts";
import type { ProgrammeReport } from "../../api/temple-content.ts";
import FormAlert from "../ui/FormAlert.tsx";
import { PERIOD_OPTIONS, monthLabel, programmeFigure, programmePercent, rupees } from "./programme-period.ts";

type Props = { load: (months: number) => Promise<ProgrammeReport[]>; reloadKey: number };

const cell = "px-3 py-2 text-right tabular-nums";

/** Month-by-month report of the programmes linked to a donation fund, with a CSV download. */
export default function TempleProgrammeReport({ load, reloadKey }: Props) {
  const [months, setMonths] = useState(12);
  const [report, setReport] = useState<ProgrammeReport[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    load(months)
      .then(setReport)
      .catch((err: unknown) => setError(errorMessage(err)));
    // load is rebuilt every render; months and saves (reloadKey) are what matter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [months, reloadKey]);

  function downloadCsv() {
    if (!report) return;
    const rows = [["Programme", "Month", "Online (₹)", "Paid donations", "Offline (₹)", "Total (₹)", "Progress", "Target"]];
    for (const p of report) {
      for (const m of p.months) {
        const total = m.onlineRupees + m.offlineRupees;
        rows.push([p.title, m.month, String(m.onlineRupees), String(m.donations), String(m.offlineRupees), String(total), String(m.done), p.period === "month" ? String(p.target) : ""]);
      }
    }
    const csv = rows.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([`﻿${csv}`], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `community-programmes-${months}-months.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="space-y-4 rounded-xl border border-line bg-surface p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-ink">Programme report</h2>
          <p className="mt-1 text-sm text-ink-body">Paid donations and offline cash of the automatic programmes, month by month.</p>
        </div>
        <div className="flex items-center gap-2">
          <select className="h-9 rounded-lg border border-ed-border bg-surface px-2 text-sm" value={months} onChange={(e) => setMonths(Number(e.target.value))} aria-label="Months">
            <option value={6}>Last 6 months</option>
            <option value={12}>Last 12 months</option>
            <option value={24}>Last 24 months</option>
          </select>
          <Button size="sm" variant="secondary" isDisabled={!report?.length} onPress={downloadCsv}>
            <Download className="size-4" /> CSV
          </Button>
        </div>
      </div>

      {error && <FormAlert status="danger">{error}</FormAlert>}
      {!report && !error && <Spinner size="sm" />}
      {report && report.length === 0 && (
        <p className="text-sm text-ink-muted">No programme is linked to a donation fund yet. Choose “Automatic from donations” on a programme and save.</p>
      )}

      {report?.map((p) => {
        const current = { done: p.current.done, target: p.target, unit: p.unit };
        const period = PERIOD_OPTIONS.find((o) => o.value === p.period)?.short ?? "";
        return (
          <div key={`${p.title}-${p.fundId}`} className="space-y-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold text-ink">{p.title}</h3>
              <span className="text-xs text-ink-muted">
                {period}: {programmeFigure(current, p.money)} · {programmePercent(current)}%
              </span>
            </div>
            <div className="overflow-x-auto rounded-lg border border-line">
              <table className="w-full text-sm">
                <thead className="bg-canvas text-xs text-ink-muted">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium">Month</th>
                    <th className={`${cell} font-medium`}>Online</th>
                    <th className={`${cell} font-medium`}>Donations</th>
                    <th className={`${cell} font-medium`}>Offline</th>
                    <th className={`${cell} font-medium`}>Total</th>
                    {p.period === "month" && <th className={`${cell} font-medium`}>Of target</th>}
                  </tr>
                </thead>
                <tbody>
                  {p.months.map((m) => (
                    <tr key={m.month} className="border-t border-line">
                      <td className="px-3 py-2">{monthLabel(m.month)}</td>
                      <td className={cell}>{rupees(m.onlineRupees)}</td>
                      <td className={cell}>{m.donations}</td>
                      <td className={cell}>{rupees(m.offlineRupees)}</td>
                      <td className={cell}>{p.money ? rupees(m.onlineRupees + m.offlineRupees) : `${m.done.toLocaleString("en-IN")} ${p.unit}`.trim()}</td>
                      {p.period === "month" && <td className={cell}>{programmePercent({ done: m.done, target: p.target })}%</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </section>
  );
}
