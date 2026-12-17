import type { EnquiryAttachment } from "../../api/enquiries.ts";
import TicketAttachments from "../support/TicketAttachments.tsx";

type Props = {
  files: EnquiryAttachment[];
  load: (fileId: string) => Promise<Blob>;
  onError: (message: string) => void;
};

/** Files the visitor sent with the form (material list, BOQ, photos), grouped by the field they came from. */
export default function EnquiryFiles({ files, load, onError }: Props) {
  if (files.length === 0) return null;
  const groups = new Map<string, EnquiryAttachment[]>();
  for (const file of files) groups.set(file.label, [...(groups.get(file.label) ?? []), file]);
  return (
    <section>
      <h3 className="text-xs font-medium tracking-wide text-ink-muted uppercase">Attached files</h3>
      <div className="mt-2 flex flex-col gap-3 rounded-xl bg-canvas px-4 py-3">
        {[...groups].map(([label, group]) => (
          <div key={label}>
            <p className="text-xs font-medium text-ink-muted">{label}</p>
            <TicketAttachments attachments={group} load={load} onError={onError} />
          </div>
        ))}
      </div>
    </section>
  );
}
