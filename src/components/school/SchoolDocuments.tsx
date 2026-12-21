import { useState } from "react";
import { Button } from "@heroui/react";
import { websiteEnquiriesApi } from "../../api/enquiries.ts";
import { errorMessage } from "../../api/http.ts";
import type { SchoolDocument, SchoolRecord, SchoolRecordUpdate } from "../../api/school.ts";
import { downloadBlob } from "../../utils/download.ts";
import { inputClass } from "../institute/institute-fields.tsx";
import { Pill } from "./SchoolStagePill.tsx";

const STATES: Record<SchoolDocument["status"], string> = { VERIFIED: "Verified", REQUESTED: "Asked the parent", RECEIVED: "To check", MISSING: "Not sent" };

type Props = {
  websiteId: string;
  record: SchoolRecord;
  busy: boolean;
  onUpdate: (document: NonNullable<SchoolRecordUpdate["document"]>, done: string) => void;
  onError: (message: string) => void;
};

/** The application's documents: download, mark as verified, or ask the parent for one. */
export default function SchoolDocuments({ websiteId, record, busy, onUpdate, onError }: Props) {
  const [other, setOther] = useState("");
  const [asking, setAsking] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  async function download(doc: SchoolDocument) {
    if (!doc.file) return;
    try {
      downloadBlob(await websiteEnquiriesApi(websiteId).file!(record.enquiryId, doc.file.id), doc.file.name);
    } catch (err) {
      onError(errorMessage(err));
    }
  }
  function ask(label: string, note: string) {
    onUpdate({ label, status: "REQUESTED", note }, `Asked for: ${label}.`);
    setAsking(null);
    setReason("");
  }

  return (
    <section className="space-y-3 rounded-xl border border-line bg-surface p-5">
      <h3 className="text-sm font-semibold text-ink">Documents</h3>
      {record.documents.map((doc) => (
        <div key={doc.label} className="rounded-lg border border-line px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="min-w-40 flex-1 text-sm text-ink">
              {doc.label}
              {doc.note && <span className="block text-xs text-ink-muted">{doc.note}</span>}
            </span>
            <Pill tone={doc.status}>{STATES[doc.status]}</Pill>
            {doc.file && (
              <Button size="sm" variant="secondary" onPress={() => download(doc)}>
                Download
              </Button>
            )}
            {doc.file && doc.status !== "VERIFIED" && (
              <Button size="sm" isDisabled={busy} onPress={() => onUpdate({ label: doc.label, status: "VERIFIED" }, `${doc.label} is verified.`)}>
                Verify
              </Button>
            )}
            <Button size="sm" variant="ghost" isDisabled={busy} onPress={() => setAsking(asking === doc.label ? null : doc.label)}>
              {doc.file ? "Ask again" : "Ask for it"}
            </Button>
          </div>
          {asking === doc.label && (
            <div className="mt-2 flex flex-wrap gap-2">
              <input className={`${inputClass} max-w-md`} aria-label="Reason" maxLength={300} placeholder="Reason (optional), e.g. the photo is not clear" value={reason} onChange={(e) => setReason(e.target.value)} />
              <Button size="sm" isDisabled={busy} onPress={() => ask(doc.label, reason.trim())}>
                Send
              </Button>
            </div>
          )}
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        <input className={`${inputClass} max-w-xs`} aria-label="Another document" maxLength={120} placeholder="Another document" value={other} onChange={(e) => setOther(e.target.value)} />
        <Button
          size="sm"
          variant="secondary"
          isDisabled={busy || !other.trim()}
          onPress={() => {
            ask(other.trim(), "");
            setOther("");
          }}
        >
          Ask the parent for it
        </Button>
      </div>
    </section>
  );
}
