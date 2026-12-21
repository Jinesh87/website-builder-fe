import { useState } from "react";
import { Button } from "@heroui/react";
import { schoolApi, type SchoolDownload } from "../../api/school.ts";
import type { WebsiteDetail } from "../../api/websites.ts";
import { TextField, labelClass } from "../institute/institute-fields.tsx";
import MediaPickerDialog from "../media/MediaPickerDialog.tsx";
import { formatSize } from "../support/support-labels.ts";
import { useSavedList } from "../temple/useSavedList.ts";
import SchoolListPanel from "./SchoolListPanel.tsx";

function FileField({ website, item, set }: { website: WebsiteDetail; item: SchoolDownload; set: (patch: Partial<SchoolDownload>) => void }) {
  const [picking, setPicking] = useState(false);
  return (
    <div className={labelClass}>
      File
      <div className="flex flex-wrap items-center gap-2 text-sm font-normal">
        {item.url ? (
          <a href={item.url} target="_blank" rel="noreferrer" className="text-ed-accent underline">
            Open file{item.size && ` (${item.size})`}
          </a>
        ) : (
          <span className="text-ink-muted">No file yet: the website shows “Request copy”.</span>
        )}
        <Button size="sm" variant="secondary" onPress={() => setPicking(true)}>
          {item.url ? "Change file" : "Choose file"}
        </Button>
        {item.url && (
          <Button size="sm" variant="ghost" onPress={() => set({ mediaId: null, url: "", size: "" })}>
            Remove file
          </Button>
        )}
      </div>
      {picking && (
        <MediaPickerDialog
          clientId={website.clientId}
          websiteId={website.id}
          kind="DOCUMENT"
          onPick={(file) => {
            set({ mediaId: file.id, url: file.url, size: formatSize(file.sizeBytes) });
            setPicking(false);
          }}
          onClose={() => setPicking(false)}
        />
      )}
    </div>
  );
}

/** Shop → Downloads: the files on Downloads & Circulars. */
export default function SchoolDownloadsPanel({ website }: { website: WebsiteDetail }) {
  const api = schoolApi(website.id);
  const list = useSavedList<SchoolDownload>(
    () => api.content().then((reply) => reply.content.downloads),
    (downloads) => api.save({ downloads }).then((reply) => reply.content.downloads),
    website.id,
  );
  return (
    <SchoolListPanel
      title="Downloads"
      about="Circulars, forms and other files on the Downloads & Circulars page. The file with “Prospectus” in its name is also the download on the School Prospectus page."
      noun="document"
      max={100}
      list={list}
      empty={() => ({ title: "", category: "Circular", mediaId: null, url: "", size: "" })}
      name={(item) => item.title}
      complete={(item) => Boolean(item.title.trim())}
    >
      {(item, set) => (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField label="Name" value={item.title} onChange={(title) => set({ title })} placeholder="Circular: Winter break" />
            <TextField label="Category" max={40} value={item.category} onChange={(category) => set({ category })} placeholder="Circular" />
          </div>
          <FileField website={website} item={item} set={set} />
        </>
      )}
    </SchoolListPanel>
  );
}
