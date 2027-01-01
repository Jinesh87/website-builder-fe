import { useEffect, useState } from "react";
import { Spinner } from "@heroui/react";
import type { CrmMeta } from "../../../api/crm.ts";
import { crmExtrasApi, type CrmReport } from "../../../api/crm-extras.ts";
import { errorMessage } from "../../../api/http.ts";
import FormAlert from "../../ui/FormAlert.tsx";
import SelectInput from "../../ui/SelectInput.tsx";
import { SOURCE_LABEL, STAGE_META } from "../lead-labels.ts";
import { BarList, ReportCard, StatTile } from "./ReportBits.tsx";
import LeadTrend from "./LeadTrend.tsx";

const RANGES = [
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 3 months" },
  { value: "365", label: "Last 12 months" },
  { value: "custom", label: "Pick dates" },
];
const ALL = "ALL";
const INPUT = "h-9 rounded-lg border border-line bg-surface px-3 text-sm text-ink";

/** "YYYY-MM-DD" in India, `days` ago. */
function indiaDate(daysAgo = 0): string {
  return new Date(Date.now() + 5.5 * 3600_000 - daysAgo * 86_400_000).toISOString().slice(0, 10);
}

/** Managers and the owner: how leads are doing over the chosen days. */
export default function CrmReports({ meta }: { meta: CrmMeta }) {
  const [range, setRange] = useState("30");
  const [from, setFrom] = useState(indiaDate(29));
  const [to, setTo] = useState(indiaDate());
  const [websiteId, setWebsiteId] = useState(ALL);
  const [report, setReport] = useState<CrmReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const query = range === "custom" ? { from, to } : { from: indiaDate(Number(range) - 1), to: indiaDate() };
    let live = true;
    crmExtrasApi
      .report({ ...query, websiteId: websiteId === ALL ? undefined : websiteId })
      .then((data) => live && (setReport(data), setError(null)))
      .catch((err: unknown) => live && setError(errorMessage(err)));
    return () => {
      live = false;
    };
  }, [range, from, to, websiteId]);

  const t = report?.totals;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-44">
          <SelectInput label="Leads that came in" value={range} onChange={setRange} options={RANGES} />
        </div>
        {range === "custom" && (
          <>
            <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
              From
              <input type="date" className={INPUT} value={from} max={to} onChange={(event) => event.target.value && setFrom(event.target.value)} />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
              To
              <input type="date" className={INPUT} value={to} min={from} max={indiaDate()} onChange={(event) => event.target.value && setTo(event.target.value)} />
            </label>
          </>
        )}
        {meta.websites.length > 1 && (
          <div className="w-52">
            <SelectInput label="Website" value={websiteId} onChange={setWebsiteId} options={[{ value: ALL, label: "All websites" }, ...meta.websites.map((site) => ({ value: site.id, label: site.name }))]} />
          </div>
        )}
      </div>

      {error && <FormAlert status="danger">{error}</FormAlert>}
      {!report || !t ? (
        !error && (
          <div className="grid place-items-center py-16">
            <Spinner />
          </div>
        )
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            <StatTile label="New leads" value={t.leads} hint={t.spam ? `${t.spam} spam not counted` : undefined} />
            <StatTile label="Still open" value={t.open} />
            <StatTile label="Won" value={t.won} />
            <StatTile label="Lost" value={t.lost} />
            <StatTile label="Win rate" value={t.winRate === null ? "—" : `${t.winRate}%`} hint="Won out of won + lost" />
            <StatTile label="Became customers" value={t.converted} hint={`${t.quotations} ${t.quotations === 1 ? "quotation" : "quotations"} made`} />
          </div>

          <ReportCard title={report.byMonth ? "New leads per month" : "New leads per day"}>
            <LeadTrend trend={report.trend} byMonth={report.byMonth} />
          </ReportCard>

          <div className="grid gap-4 lg:grid-cols-2">
            <ReportCard title="Where leads came from" note="Point at a row to see how many were won.">
              <BarList
                empty="No leads in these days."
                rows={report.bySource.map((row) => ({ key: row.source, label: SOURCE_LABEL[row.source], value: row.count, detail: `${row.won} won` }))}
              />
            </ReportCard>
            <ReportCard title="Where they are now">
              <BarList
                empty="No leads in these days."
                rows={report.byStage
                  .filter((row) => row.stage !== "SPAM")
                  .map((row) => ({
                    key: row.stage,
                    label: (
                      <span className="inline-flex items-center gap-2">
                        <span className={`size-2 rounded-full ${STAGE_META[row.stage].dot}`} aria-hidden />
                        {STAGE_META[row.stage].label}
                      </span>
                    ),
                    value: row.count,
                  }))}
              />
            </ReportCard>
          </div>

          <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
            <ReportCard title="How each person is doing" note="Overdue follow-ups are as of now.">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-line text-left text-xs text-ink-muted">
                      <th className="py-2 pr-3 font-medium">Person</th>
                      {["Leads", "Open", "Won", "Lost", "Win rate", "Overdue"].map((head) => (
                        <th key={head} className="px-2 py-2 text-right font-medium">
                          {head}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {report.people.map((person) => (
                      <tr key={person.id ?? "none"}>
                        <td className={`py-2 pr-3 ${person.id ? "text-ink" : "text-ink-muted"}`}>{person.name}</td>
                        <td className="px-2 py-2 text-right tabular-nums text-ink">{person.leads}</td>
                        <td className="px-2 py-2 text-right tabular-nums text-ink-body">{person.open}</td>
                        <td className="px-2 py-2 text-right tabular-nums text-ink-body">{person.won}</td>
                        <td className="px-2 py-2 text-right tabular-nums text-ink-body">{person.lost}</td>
                        <td className="px-2 py-2 text-right tabular-nums text-ink-body">{person.won + person.lost ? `${Math.round((person.won / (person.won + person.lost)) * 100)}%` : "—"}</td>
                        <td className={`px-2 py-2 text-right tabular-nums ${person.overdue ? "font-semibold text-rose-700" : "text-ink-muted"}`}>{person.overdue}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </ReportCard>
            <ReportCard title="Why leads were lost">
              <BarList empty="No lost leads in these days." rows={report.lostReasons.map((row) => ({ key: row.reason, label: row.reason, value: row.count }))} />
            </ReportCard>
          </div>
        </>
      )}
    </div>
  );
}
