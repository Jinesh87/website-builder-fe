import { useEffect, useState } from "react";
import { Button } from "@heroui/react";
import { ArrowLeft } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import { SCHOOL_STAGES, schoolApi, type SchoolRecord, type SchoolSaved } from "../../api/school.ts";
import type { WebsiteDetail } from "../../api/websites.ts";
import { TextField, areaClass, labelClass } from "../institute/institute-fields.tsx";
import { formatInr, formatWhen } from "../shop/shop-format.ts";
import FormAlert from "../ui/FormAlert.tsx";
import SelectInput from "../ui/SelectInput.tsx";
import SchoolDocuments from "./SchoolDocuments.tsx";
import SchoolStagePill from "./SchoolStagePill.tsx";
import { visitDay } from "./school-format.ts";

const card = "rounded-xl border border-line bg-surface p-5";

type Props = { website: WebsiteDetail; record: SchoolRecord; onChange: (record: SchoolRecord) => void; onBack: () => void };

/** One application or visit: stage, documents, fees and the messages with the parent. */
export default function SchoolRecordView({ website, record, onChange, onBack }: Props) {
  const api = schoolApi(website.id);
  const [stage, setStage] = useState(record.stage);
  const [note, setNote] = useState("");
  const [date, setDate] = useState(record.visitDate ?? "");
  const [time, setTime] = useState(record.visitTime ?? "");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const isVisit = record.kind === "VISIT";
  const moved = isVisit && (date !== (record.visitDate ?? "") || time !== (record.visitTime ?? ""));

  useEffect(() => {
    schoolApi(website.id).record(record.id).then(onChange).catch(() => undefined);
    // Once per opened record: marks the parent's messages as read and brings the newest state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [website.id, record.id]);

  async function run(work: () => Promise<SchoolSaved>, done: string, after?: () => void) {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const saved = await work();
      onChange(saved.record);
      setStage(saved.record.stage);
      after?.();
      setNotice(saved.emailed ? `${done} The parent also got an email.` : `${done} The parent sees it in the Parent Portal.`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const facts: [string, string | null][] = isVisit
    ? [["Visit", record.visitType], ["Date and time", visitDay(record)], ["Phone", record.phone], ["Email", record.email]]
    : [["Class", record.className], ["Academic year", record.year], ["Parents", record.parents], ["Phone", record.phone], ["Email", record.email], ["Address", record.address], ["Admission number", record.admissionNumber]];

  return (
    <div className="max-w-4xl space-y-4">
      <Button size="sm" variant="ghost" onPress={onBack}>
        <ArrowLeft className="size-4" /> {isVisit ? "All visits" : "All applications"}
      </Button>
      {notice && <FormAlert status="success">{notice}</FormAlert>}
      {error && <FormAlert status="danger">{error}</FormAlert>}

      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-ink">{record.name}</h2>
            <p className="text-xs text-ink-muted">
              {record.reference} · sent {formatWhen(record.sentAt)}
            </p>
          </div>
          <SchoolStagePill record={record} />
        </div>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          {facts.filter(([, value]) => value).map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-ink-muted">{label}</dt>
              <dd className="break-words text-ink">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-xs text-ink-muted">All the answers of the form are in Enquiries, under {record.reference}.</p>
      </section>

      <section className={`${card} space-y-3`}>
        <h3 className="text-sm font-semibold text-ink">{isVisit ? "Confirm or change the visit" : "Move to a stage"}</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <SelectInput label="Stage" value={stage} onChange={setStage} options={SCHOOL_STAGES[record.kind]} />
          {isVisit && <TextField label="Date" type="date" value={date} onChange={setDate} />}
          {isVisit && <TextField label="Time" max={20} value={time} onChange={setTime} placeholder="10:00" />}
        </div>
        <label className={labelClass}>
          Note for the parent (optional)
          <textarea className={areaClass} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
        </label>
        {!isVisit && stage === "CONFIRMED" && record.stage !== "CONFIRMED" && (
          <p className="text-xs text-ink-muted">Confirming gives the child an admission number and puts the admission letter in the Parent Portal.</p>
        )}
        <Button
          isDisabled={busy || (stage === record.stage && !moved && !note.trim()) || (isVisit && (!date || !time.trim()))}
          onPress={() =>
            run(
              () => api.update(record.id, { ...(stage !== record.stage ? { stage } : {}), ...(moved ? { visitDate: date, visitTime: time.trim() } : {}), ...(note.trim() ? { note: note.trim() } : {}) }),
              "Saved.",
              () => setNote(""),
            )
          }
        >
          Save and tell the parent
        </Button>
      </section>

      {!isVisit && <SchoolDocuments websiteId={website.id} record={record} busy={busy} onError={setError} onUpdate={(patch, done) => run(() => api.update(record.id, { document: patch }), done)} />}

      {!isVisit && (
        <section className={card}>
          <h3 className="text-sm font-semibold text-ink">Fees paid</h3>
          {record.fees.length === 0 && <p className="mt-2 text-sm text-ink-muted">No fee paid with this reference yet. Payments are in Shop → Orders.</p>}
          {record.fees.map((fee) => (
            <div key={`${fee.orderNumber}-${fee.name}-${fee.className}`} className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="text-ink">
                {fee.name} · {fee.className} <span className="text-ink-muted">· Order #{fee.orderNumber} · {formatWhen(fee.paidAt)}</span>
                {fee.className !== record.className && <span className="ml-2 text-ed-danger">Paid for another class</span>}
              </span>
              <span className="font-medium text-ink">{formatInr(fee.amountPaise)}</span>
            </div>
          ))}
        </section>
      )}

      <section className={`${card} space-y-3`}>
        <h3 className="text-sm font-semibold text-ink">Messages and updates</h3>
        {record.messages.length === 0 && <p className="text-sm text-ink-muted">Nothing yet.</p>}
        {record.messages.map((m) => (
          <div key={m.id} className={`rounded-lg px-4 py-2 text-sm ${m.fromSchool ? "mr-10 bg-canvas" : "ml-10 bg-ed-accent-soft"}`}>
            <p className="text-xs text-ink-muted">
              {m.fromSchool ? "School" : "Parent"} · {formatWhen(m.createdAt)}
            </p>
            <p className="break-words whitespace-pre-line text-ink">{m.body}</p>
          </div>
        ))}
        <label className={labelClass}>
          Write to the parent
          <textarea className={areaClass} maxLength={2000} value={message} onChange={(e) => setMessage(e.target.value)} />
        </label>
        <Button isDisabled={busy || !message.trim()} onPress={() => run(() => api.message(record.id, message.trim()), "Message sent.", () => setMessage(""))}>
          Send message
        </Button>
      </section>
    </div>
  );
}
