import { useEffect, useMemo, useState } from "react";
import { Button, Spinner } from "@heroui/react";
import { errorMessage } from "../../api/http.ts";
import { roomReportsApi, type ReportGroup, type RoomReport } from "../../api/room-reports.ts";
import { rupees, type RoomBooking, type roomsApi } from "../../api/rooms.ts";
import { downloadBlob } from "../../utils/download.ts";
import { ReportCard, StatTile } from "../reports/ReportBits.tsx";
import ReportRangePicker from "../reports/ReportRangePicker.tsx";
import { indiaDate, rangeQuery } from "../reports/report-range.ts";
import TrendBars from "../reports/TrendBars.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import RoomBookingDialog from "./RoomBookingDialog.tsx";
import { CancelledList, PendingList, RoomTypeTable } from "./RoomReportLists.tsx";

function bucketLabel(key: string, group: ReportGroup, long = false): string {
  if (group === "month") return new Date(`${key}-01T00:00:00`).toLocaleDateString("en-IN", { month: long ? "long" : "short", year: long ? "numeric" : "2-digit" });
  const label = new Date(`${key}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", ...(long ? { year: "numeric" } : {}) });
  return group === "week" && long ? `the week of ${label}` : label;
}

const PER = { day: "day", week: "week", month: "month" } as const;

/** Owner only: bookings, how full the hotel was and money, for the chosen days, with Excel and PDF downloads. */
export default function RoomReportsTab({ websiteId, api }: { websiteId: string; api: ReturnType<typeof roomsApi> }) {
  const reports = useMemo(() => roomReportsApi(websiteId), [websiteId]);
  const [range, setRange] = useState("30");
  const [from, setFrom] = useState(indiaDate(29));
  const [to, setTo] = useState(indiaDate());
  const [report, setReport] = useState<RoomReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"xlsx" | "pdf" | null>(null);
  const [open, setOpen] = useState<RoomBooking | null>(null);
  const query = useMemo(() => rangeQuery(range, from, to), [range, from, to]);

  useEffect(() => {
    let live = true;
    reports
      .report(query)
      .then((data) => live && (setReport(data), setError(null)))
      .catch((err: unknown) => live && setError(errorMessage(err)));
    return () => {
      live = false;
    };
  }, [reports, query]);

  async function download(format: "xlsx" | "pdf") {
    setBusy(format);
    try {
      downloadBlob(await reports.download(query, format), `room-report-${query.from}-to-${query.to}.${format}`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  async function openBooking(id: string) {
    try {
      setOpen(await api.booking(id));
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  const t = report?.totals;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <ReportRangePicker label="Days" range={range} from={from} to={to} onRange={setRange} onFrom={setFrom} onTo={setTo} />
        <div className="ml-auto flex gap-2">
          <Button size="sm" variant="secondary" onPress={() => download("xlsx")} isPending={busy === "xlsx"} isDisabled={busy !== null || !report}>
            Download Excel
          </Button>
          <Button size="sm" variant="secondary" onPress={() => download("pdf")} isPending={busy === "pdf"} isDisabled={busy !== null || !report}>
            Download PDF
          </Button>
        </div>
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
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
            <StatTile label="Bookings made" value={t.bookings} hint={`${t.roomNightsBooked} room-nights · ${rupees(t.bookedPaise)}`} />
            <StatTile label="Occupancy" value={`${t.occupancyPct}%`} hint={`${t.roomNightsStayed} of ${t.roomNightsOpen} room-nights filled`} />
            <StatTile label="Money received" value={rupees(t.receivedPaise)} hint={t.refundedPaise ? `${rupees(t.refundedPaise)} refunded` : "No refunds"} />
            <StatTile label="Balance still due" value={rupees(t.balanceDuePaise)} hint="All bookings, as of today" />
            <StatTile label="Cancelled" value={t.cancelled} hint="In these days" />
          </div>

          <ReportCard title={`Bookings made per ${PER[report.group]}`}>
            <TrendBars
              empty="No bookings were made in these days."
              hint={`Point at a bar to see the ${PER[report.group]}.`}
              points={report.trend.map((row) => ({ key: row.key, label: bucketLabel(row.key, report.group), value: row.bookings, detail: rupees(row.receivedPaise) }))}
              describe={(point) => `${point.value} ${point.value === 1 ? "booking" : "bookings"} ${report.group === "day" ? "on" : "in"} ${bucketLabel(point.key, report.group, true)} · ${point.detail} received`}
            />
          </ReportCard>

          <ReportCard title="By room type" note="Occupancy counts nights stayed in these days; blocked rooms aren't counted as open.">
            <RoomTypeTable rows={report.byType} />
          </ReportCard>

          <div className="grid gap-4 lg:grid-cols-2">
            <ReportCard title="Balance still due" note="Every booking with money still to come, whatever the dates.">
              <PendingList rows={report.pending} onOpen={openBooking} />
            </ReportCard>
            <ReportCard title="Cancelled in these days">
              <CancelledList rows={report.cancelledList} onOpen={openBooking} />
            </ReportCard>
          </div>
        </>
      )}
      {open && <RoomBookingDialog api={api} booking={open} onChanged={setOpen} onClose={() => setOpen(null)} />}
    </div>
  );
}
