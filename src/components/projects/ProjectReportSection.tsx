import { useMemo, useState } from "react";
import { Button } from "@heroui/react";
import { Download } from "lucide-react";
import { projectReportApi, type ProjectReport, type ReportQuery, type ReportShow } from "../../api/project-report.ts";
import { errorMessage } from "../../api/http.ts";
import { downloadBlob } from "../../utils/download.ts";
import { formatDay, todayInIndia } from "../accounts/accounts-draft.ts";
import { Card, DateInput, ListState } from "../accounts/accounts-ui.tsx";
import StatusBadge from "../accounts/StatusBadge.tsx";
import { useList } from "../accounts/use-list.ts";
import { formatInr } from "../shop/shop-format.ts";
import FormAlert from "../ui/FormAlert.tsx";
import SelectInput, { type SelectOption } from "../ui/SelectInput.tsx";
import { PROJECT_STATUS } from "./project-labels.ts";
import ReportTable from "./ReportTable.tsx";

const SHOW: SelectOption<ReportShow>[] = [
  { value: "all", label: "All projects" },
  { value: "open", label: "Running and on hold" },
  { value: "completed", label: "Completed" },
];
const signed = (paise: number) => (paise < 0 ? `−${formatInr(-paise)}` : formatInr(paise));

/** Projects → Reports: every project together. What is late, who has the work, and the money. */
export default function ProjectReportSection({ websiteId, onOpen }: { websiteId: string; onOpen: (projectId: string) => void }) {
  const api = useMemo(() => projectReportApi(websiteId), [websiteId]);
  const [query, setQuery] = useState<ReportQuery>({ show: "all", from: "", to: "" });
  const set = (change: Partial<ReportQuery>) => setQuery((current) => ({ ...current, ...change }));
  const { data, error } = useList(() => api.report(query), `${query.show}|${query.from}|${query.to}`);
  const [busy, setBusy] = useState<"pdf" | "csv" | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  async function download(format: "pdf" | "csv") {
    setBusy(format);
    setProblem(null);
    try {
      downloadBlob(await api.file(query, format), `projects-${todayInIndia()}.${format}`);
    } catch (err) {
      setProblem(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <SelectInput label="Show" value={query.show} onChange={(show) => set({ show })} options={SHOW} className="w-56" />
        <DateInput label="Started from" value={query.from} max={query.to || undefined} onChange={(from) => set({ from })} />
        <DateInput label="Started up to" value={query.to} min={query.from || undefined} onChange={(to) => set({ to })} />
        <div className="ml-auto flex gap-2">
          {(["pdf", "csv"] as const).map((format) => (
            <Button key={format} size="sm" variant="outline" isPending={busy === format} isDisabled={busy !== null || !data?.projects.length} onPress={() => void download(format)}>
              <Download className="size-4" aria-hidden /> {format === "pdf" ? "PDF" : "Excel (CSV)"}
            </Button>
          ))}
        </div>
      </div>
      {problem && <FormAlert status="danger">{problem}</FormAlert>}
      {error && <FormAlert status="danger">{error}</FormAlert>}
      {!data && !error && <ListState error={null} loading empty={null} />}
      {data && <Report report={data} onOpen={onOpen} />}
    </div>
  );
}

function Figures({ items }: { items: [label: string, value: string | number, bad?: boolean][] }) {
  return (
    <dl className="grid grid-cols-2 gap-4 px-5 py-4 sm:grid-cols-3 lg:grid-cols-6">
      {items.map(([label, value, bad]) => (
        <div key={label}>
          <dt className="text-xs text-ink-muted">{label}</dt>
          <dd className={`text-lg font-semibold ${bad ? "text-red-600" : "text-ink"}`}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Report({ report, onOpen }: { report: ProjectReport; onOpen: (projectId: string) => void }) {
  const { counts, money, projects, lateStages, people } = report;
  const open = (id: string, text: string) => (
    <button type="button" onClick={() => onOpen(id)} className="text-left font-medium text-ink underline underline-offset-2">
      {text}
    </button>
  );
  if (!projects.length) return <Card title="Projects"><ListState error={null} loading={false} empty="No projects to report on here." /></Card>;
  return (
    <>
      <Card title="Summary" text="Cancelled projects aren't counted.">
        <Figures items={[["Projects", counts.total], ["Running", counts.running], ["On hold", counts.onHold], ["Completed", counts.completed], ["Late", counts.late, counts.late > 0]]} />
        {money && (
          <div className="border-t border-line">
            <Figures
              items={[
                ["Agreed price", formatInr(money.valuePaise)],
                ["Billed", formatInr(money.billedPaise)],
                ["Received", formatInr(money.receivedPaise)],
                ["Still due", formatInr(money.duePaise)],
                ["Costs", formatInr(money.costPaise)],
                ["Billed less costs", signed(money.profitPaise), money.profitPaise < 0],
              ]}
            />
          </div>
        )}
      </Card>
      <Card title="Late stages" text="Past their due day in running projects.">
        <ReportTable
          empty="Nothing is late."
          columns={["Project", "Stage", "Responsible", "Due", "Days late"]}
          numbers={[4]}
          rows={lateStages.map((row) => ({
            key: `${row.projectId}-${row.stage}-${row.dueOn}`,
            cells: [open(row.projectId, `${row.code} ${row.projectName}`), row.stage, row.who ?? "Nobody yet", formatDay(row.dueOn), <span className="font-medium text-red-600">{row.daysLate}</span>],
          }))}
        />
      </Card>
      <Card title="Work by person" text="Stages given to each person or team.">
        <ReportTable
          columns={["Person or team", "Working on", "Late", "Still to come", "Done", "Done late"]}
          numbers={[1, 2, 3, 4, 5]}
          rows={people.map((row) => ({ key: row.who, cells: [row.who, row.working, row.late, row.waiting, row.done, row.doneLate] }))}
        />
      </Card>
      <Card title="All projects">
        <ReportTable
          columns={["Project", "Status", "Done", "Stage now", "Finish"]}
          numbers={[2]}
          rows={projects.map((row) => ({
            key: row.id,
            cells: [
              <>
                {open(row.id, `${row.code} ${row.name}`)}
                {row.customerName && <span className="block text-xs text-ink-muted">{row.customerName}</span>}
              </>,
              <StatusBadge tone={row.late ? "late" : PROJECT_STATUS[row.status].tone}>{row.late ? "Late" : PROJECT_STATUS[row.status].label}</StatusBadge>,
              `${row.progress}%`,
              row.current.join(", ") || "—",
              formatDay(row.finish),
            ],
          }))}
        />
      </Card>
      {money && (
        <Card title="Money by project" text="Costs are the purchases and stock counted in each project.">
          <ReportTable
            columns={["Project", "Agreed price", "Budget", "Billed", "Received", "Still due", "Costs", "Billed less costs"]}
            numbers={[1, 2, 3, 4, 5, 6, 7]}
            rows={projects.map((row) => {
              const over = row.budgetPaise !== null && row.money!.costPaise > row.budgetPaise;
              return {
                key: row.id,
                cells: [
                  open(row.id, `${row.code} ${row.name}`),
                  row.valuePaise === null ? "—" : formatInr(row.valuePaise),
                  row.budgetPaise === null ? "—" : formatInr(row.budgetPaise),
                  formatInr(row.money!.billedPaise),
                  formatInr(row.money!.receivedPaise),
                  formatInr(row.money!.duePaise),
                  <span className={over ? "font-medium text-red-600" : ""} title={over ? "Over the budget" : undefined}>{formatInr(row.money!.costPaise)}</span>,
                  signed(row.money!.profitPaise),
                ],
              };
            })}
          />
        </Card>
      )}
    </>
  );
}
