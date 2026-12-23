import { useRef, useState } from "react";
import { Button } from "@heroui/react";
import { FileArchive } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import type { ProductionApi, ProductionJob, ReleasePage } from "../../api/production.ts";
import CommonModal from "../ui/AppModal.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import TextInput from "../ui/TextInput.tsx";
import ReleasePagePicker from "./ReleasePagePicker.tsx";

const MAX_MB = 20;

/** Upload a release zip made by the SketchUp extension, with an optional job label and revision note. */
export default function UploadReleaseDialog({
  api,
  job,
  onUploaded,
  onClose,
}: {
  api: ProductionApi;
  /** Set when adding the next revision of a job. */
  job: ProductionJob | null;
  onUploaded: (jobs: ProductionJob[]) => void;
  onClose: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [label, setLabel] = useState("");
  const [note, setNote] = useState("");
  // The next revision opens the same page as the job's latest one.
  const [page, setPage] = useState<ReleasePage>(job?.releases[0]?.page ?? "installer");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function choose(next: File | undefined) {
    setError(null);
    if (!next) return;
    if (!/\.zip$/i.test(next.name)) return setError("Choose the .zip of the release folder.");
    if (next.size > MAX_MB * 1024 * 1024) return setError(`A release zip can be up to ${MAX_MB} MB.`);
    setFile(next);
  }

  async function upload() {
    if (!file) return;
    setSaving(true);
    setError(null);
    try {
      onUploaded(await api.upload(file, job ? "" : label.trim(), note.trim(), page));
      onClose();
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  return (
    <CommonModal
      isOpen
      onClose={onClose}
      size="md"
      title={job ? `New revision of ${job.label ?? job.project}` : "Upload a release"}
      subtitle="The zip the SketchUp extension made with “Generate release package”."
      primaryAction={{ label: "Upload", onPress: upload, isPending: saving, isDisabled: saving || !file }}
      secondaryAction={{ label: "Cancel", onPress: onClose }}
    >
      <div className="space-y-4">
        {error && <FormAlert status="danger">{error}</FormAlert>}
        <div className="flex items-center gap-3 rounded-lg border border-dashed border-line p-4">
          <FileArchive className="size-6 shrink-0 text-ink-muted" aria-hidden />
          <div className="min-w-0 flex-1 text-sm">
            <p className="truncate font-medium text-ink">{file ? file.name : "No file chosen"}</p>
            <p className="text-xs text-ink-muted">{file ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` : `Up to ${MAX_MB} MB. The project and revision are read from it.`}</p>
          </div>
          <Button size="sm" variant="outline" onPress={() => input.current?.click()}>
            Choose zip
          </Button>
          <input ref={input} type="file" accept=".zip,application/zip" hidden onChange={(event) => choose(event.target.files?.[0])} />
        </div>
        {!job && (
          <TextInput
            name="label"
            label="Job label (optional)"
            description="Your own name for the job, e.g. “Babu Pulickal – Kitchen, Aluva”. Only you see it."
            value={label}
            onChange={setLabel}
          />
        )}
        <TextInput
          name="note"
          label="Revision note (optional)"
          description="What this revision is or what changed, e.g. “Shutter colour changed”."
          value={note}
          onChange={setNote}
        />
        <ReleasePagePicker value={page} onChange={setPage} />
      </div>
    </CommonModal>
  );
}
