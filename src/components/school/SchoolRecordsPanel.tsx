import { useEffect, useState } from "react";
import { Spinner } from "@heroui/react";
import { errorMessage } from "../../api/http.ts";
import { SCHOOL_STAGES, schoolApi, type SchoolRecord, type SchoolRecordKind } from "../../api/school.ts";
import type { WebsiteDetail } from "../../api/websites.ts";
import { formatWhen } from "../shop/shop-format.ts";
import FormAlert from "../ui/FormAlert.tsx";
import SelectInput from "../ui/SelectInput.tsx";
import { inputClass } from "../institute/institute-fields.tsx";
import SchoolRecordView from "./SchoolRecordView.tsx";
import SchoolStagePill from "./SchoolStagePill.tsx";
import { visitDay } from "./school-format.ts";

const TEXT = {
  APPLICATION: {
    title: "Admissions",
    about: "Every online application from the website. Open one to check its documents, move it to the next stage and write to the parent. Parents see each change in their Parent Portal and get it by email.",
    empty: "No applications yet. They show here when a parent sends the Apply Online form.",
  },
  VISIT: {
    title: "Campus visits",
    about: "Visit requests from the website. Confirm the date and time, or give another one. The parent sees it in the Parent Portal and gets an email.",
    empty: "No visit requests yet. They show here when a parent sends the Book a Campus Visit form.",
  },
};

/** Shop → Admissions and Shop → Campus visits (school template). */
export default function SchoolRecordsPanel({ website, kind }: { website: WebsiteDetail; kind: SchoolRecordKind }) {
  const [records, setRecords] = useState<SchoolRecord[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [stage, setStage] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let cancelled = false;
    schoolApi(website.id)
      .records(kind)
      .then((list) => !cancelled && setRecords(list))
      .catch((err: unknown) => !cancelled && setError(errorMessage(err)));
    return () => {
      cancelled = true;
    };
  }, [website.id, kind]);

  if (error) return <FormAlert status="danger">{error}</FormAlert>;
  if (!records) return <Spinner size="sm" />;

  const open = records.find((record) => record.id === openId);
  if (open) {
    return (
      <SchoolRecordView
        website={website}
        record={open}
        onChange={(next) => setRecords(records.map((record) => (record.id === next.id ? next : record)))}
        onBack={() => setOpenId(null)}
      />
    );
  }

  const text = TEXT[kind];
  const words = search.trim().toLowerCase();
  const shown = records.filter(
    (r) =>
      (!stage || r.stage === stage) &&
      (!words || [r.name, r.parents, r.reference, r.phone, r.email, r.className].some((value) => value?.toLowerCase().includes(words))),
  );

  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-line bg-surface p-6">
        <h2 className="text-base font-semibold text-ink">{text.title}</h2>
        <p className="mt-1 max-w-3xl text-sm text-ink-body">{text.about}</p>
      </section>
      <div className="flex flex-wrap gap-3">
        <input className={`${inputClass} max-w-xs`} aria-label="Search" placeholder="Name, reference or phone" value={search} onChange={(e) => setSearch(e.target.value)} />
        <SelectInput
          ariaLabel="Stage"
          className="w-56"
          value={stage}
          onChange={setStage}
          options={[{ value: "", label: `All stages (${records.length})` }, ...SCHOOL_STAGES[kind].map((s) => ({ ...s, label: `${s.label} (${records.filter((r) => r.stage === s.value).length})` }))]}
        />
      </div>
      <div className="overflow-hidden rounded-xl border border-line bg-surface">
        {shown.length === 0 && <p className="p-6 text-sm text-ink-muted">{records.length ? "Nothing matches this search." : text.empty}</p>}
        {shown.map((record) => {
          const fresh = record.messages.some((m) => !m.fromSchool && m.unread);
          return (
            <button
              key={record.id}
              type="button"
              onClick={() => setOpenId(record.id)}
              className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 border-b border-line px-5 py-3 text-left last:border-0 hover:bg-canvas"
            >
              <span className="min-w-48 flex-1">
                <span className="block text-sm font-medium text-ink">{record.name}</span>
                <span className="block text-xs text-ink-muted">
                  {record.reference} · {kind === "APPLICATION" ? `${record.className} · ${record.parents}` : record.phone}
                </span>
              </span>
              {fresh && <span className="rounded-full bg-ed-accent-soft px-2 py-0.5 text-xs font-medium text-ed-accent">New from parent</span>}
              <span className="text-xs text-ink-muted">{kind === "APPLICATION" ? formatWhen(record.sentAt) : visitDay(record)}</span>
              <SchoolStagePill record={record} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
