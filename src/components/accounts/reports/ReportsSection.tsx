import { useState } from "react";
import type { AccountsApi } from "../../../api/accounts.ts";
import { expenseCategoryLabel, type AccountsDues, type AccountsReport, type DueRow, type ReportChannel } from "../../../api/accounts-books.ts";
import PosPeriodBar from "../../shop/pos/PosPeriodBar.tsx";
import ReportDownload from "./ReportDownload.tsx";
import { periodRange, type DayRange, type PosPeriod } from "../../shop/pos/pos-period.ts";
import { formatInr } from "../../shop/shop-format.ts";
import FormAlert from "../../ui/FormAlert.tsx";
import { formatDay, todayInIndia } from "../accounts-draft.ts";
import { Card, ListState } from "../accounts-ui.tsx";
import { useList } from "../use-list.ts";
import { useOpenRecord } from "../use-record-view.ts";

const signed = (paise: number) => `${paise < 0 ? "−" : ""}${formatInr(Math.abs(paise))}`;

/** Accounts → Reports: sales, expenses, GST and dues of the whole business. */
export default function ReportsSection({ api }: { api: AccountsApi }) {
  const today = todayInIndia();
  const [period, setPeriod] = useState<{ period: PosPeriod; range: DayRange }>({ period: "month", range: periodRange("month", today) });
  const { from, to } = period.range;
  const { data: report, error } = useList(() => api.report({ from, to }), `${from}|${to}`);
  const { data: dues, error: duesError } = useList(() => api.dues(), "dues");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PosPeriodBar period={period.period} range={period.range} today={today} onChange={(next, range) => setPeriod({ period: next, range })} />
        <ReportDownload api={api} from={from} to={to} />
      </div>
      {report ? (
        // One row on wide screens, the cards stretched to the same height so none leaves a gap.
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
          <SalesCard report={report} />
          <ExpensesCard report={report} />
          <GstCard report={report} />
        </div>
      ) : (
        <ListState error={error} loading={!error} empty={null} />
      )}
      {dues ? (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <DuesCard title="Who owes you" kind="customers" rows={dues.customers} totalPaise={dues.customersPaise} />
          <DuesCard title="Whom you owe" kind="suppliers" rows={dues.suppliers} totalPaise={dues.suppliersPaise} />
        </div>
      ) : (
        duesError && <FormAlert status="danger">{duesError}</FormAlert>
      )}
    </div>
  );
}

function Row({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex items-baseline justify-between gap-4 px-5 py-2.5 text-sm ${strong ? "border-t border-line font-semibold text-ink" : "text-ink-body"}`}>
      <span className="min-w-0">{label}</span>
      <span className={`shrink-0 tabular-nums text-ink ${strong ? "text-base" : ""}`}>{value}</span>
    </div>
  );
}

const Note = ({ children }: { children: string }) => <p className="border-t border-line px-5 py-3 text-xs text-ink-muted">{children}</p>;

function SalesCard({ report }: { report: AccountsReport }) {
  const { sales, hasShop, unpaidInvoices } = report;
  const label = (name: string, channel: ReportChannel) => `${name} (${channel.count})`;
  return (
    <Card title="Sales" text="Without GST">
      <div className="py-1.5">
        {hasShop && <Row label={label("Website orders", sales.website)} value={formatInr(sales.website.salesPaise)} />}
        {hasShop && <Row label={label("POS sales", sales.pos)} value={formatInr(sales.pos.salesPaise)} />}
        <Row label={label("Accounts invoices", sales.accounts)} value={formatInr(sales.accounts.salesPaise)} />
        <Row strong label="Total" value={formatInr(sales.total.salesPaise)} />
      </div>
      {unpaidInvoices.count > 0 && (
        <Note>
          {`${unpaidInvoices.count === 1 ? "1 invoice isn't" : `${unpaidInvoices.count} invoices aren't`} fully paid yet, with ${formatInr(unpaidInvoices.duePaise)} still due.`}
        </Note>
      )}
      {hasShop && <Note>Invoices count from the day they are made. The shop's Sales page counts them only once they are fully paid, so its total can differ.</Note>}
    </Card>
  );
}

function ExpensesCard({ report }: { report: AccountsReport }) {
  const { expenses, purchases } = report;
  return (
    <Card title="Expenses and purchases" text="Without GST">
      <div className="py-1.5">
        {expenses.byCategory.map((row) => (
          <Row key={row.category} label={expenseCategoryLabel(row.category)} value={formatInr(row.amountPaise)} />
        ))}
        <Row strong={expenses.byCategory.length > 0} label="Total expenses" value={formatInr(expenses.totalPaise)} />
      </div>
      <div className="border-t border-line py-1.5">
        <Row label={`Goods bought (${purchases.count})`} value={formatInr(purchases.costPaise)} />
      </div>
    </Card>
  );
}

function GstCard({ report }: { report: AccountsReport }) {
  const { gst } = report;
  return (
    <Card title="GST">
      <div className="py-1.5">
        <Row label="Collected on sales" value={formatInr(gst.collectedPaise)} />
        <Row label="Paid on purchases" value={signed(-gst.onPurchasesPaise)} />
        <Row label="Paid on expenses" value={signed(-gst.onExpensesPaise)} />
        <Row strong label={gst.balancePaise < 0 ? "Paid more than collected" : "Collected more than paid"} value={formatInr(Math.abs(gst.balancePaise))} />
      </div>
      <Note>A guide only. Check with your accountant before filing.</Note>
    </Card>
  );
}

function DuesCard({ title, kind, rows, totalPaise }: { title: string; kind: "customers" | "suppliers"; rows: AccountsDues["customers"]; totalPaise: number }) {
  const openRecord = useOpenRecord();
  const about = (row: DueRow) => `${row.bills} ${row.bills === 1 ? "bill" : "bills"}, oldest ${formatDay(row.oldest)}`;
  return (
    <Card title={title} text="As of today" actions={<span className="text-base font-semibold tabular-nums text-ink">{formatInr(totalPaise)}</span>}>
      {rows.length === 0 ? (
        <p className="px-5 py-6 text-sm text-ink-muted">Nothing due.</p>
      ) : (
        <ul className="max-h-96 divide-y divide-line overflow-y-auto">
          {rows.map((row) => (
            <li key={row.partyId ?? `${row.name}|${row.phone}`} className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
              <div className="min-w-0">
                {row.partyId ? (
                  <button type="button" className="max-w-full truncate font-medium text-ink hover:underline" onClick={() => openRecord(kind, row.partyId!)}>
                    {row.name}
                  </button>
                ) : (
                  <p className="truncate font-medium text-ink">{row.name}</p>
                )}
                <p className="text-xs text-ink-muted">{about(row)}</p>
              </div>
              <div className="shrink-0 text-right tabular-nums">
                <p className="font-medium text-ink">{formatInr(row.duePaise)}</p>
                {row.overduePaise > 0 && <p className="text-xs font-medium text-red-700">{formatInr(row.overduePaise)} overdue</p>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
