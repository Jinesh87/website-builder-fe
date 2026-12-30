import { useRef, useState } from "react";
import { Button } from "@heroui/react";
import { Paperclip, Upload, X } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import { mediaApi, uploadProblem } from "../../api/media.ts";
import type { ProjectStage } from "../../api/project-runs.ts";

type Props = {
  stage: ProjectStage;
  websiteId: string;
  editable: boolean;
  onAttach: (mediaId: string) => Promise<void>;
  onDetach: (mediaId: string) => void;
};

/** A stage's files: drawings, photos, PDFs. Uploaded to the media library, then linked to the stage. */
export default function StageFilesBlock({ stage, websiteId, editable, onAttach, onDetach }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setError(null);
    setBusy(true);
    try {
      for (const file of Array.from(files)) {
        const problem = uploadProblem(file);
        if (problem) throw new Error(problem);
        const saved = await mediaApi.upload({ file, websiteId });
        await onAttach(saved.id);
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div>
      <p className="mb-1.5 text-xs font-medium text-ink">
        Files{stage.files === "required" && <span className="font-normal text-ink-muted"> · needed before it can be done</span>}
      </p>
      {stage.attachments.length > 0 && (
        <ul className="mb-2 space-y-1">
          {stage.attachments.map((file) => (
            <li key={file.mediaId} className="flex items-center gap-2 text-sm">
              <Paperclip className="size-3.5 shrink-0 text-ink-muted" aria-hidden />
              <a href={file.url} target="_blank" rel="noreferrer" className="min-w-0 truncate text-ink underline-offset-2 hover:underline">
                {file.name}
              </a>
              {editable && (
                <button type="button" onClick={() => onDetach(file.mediaId)} className="text-ink-muted hover:text-red-600" aria-label={`Remove ${file.name}`}>
                  <X className="size-3.5" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {editable && (
        <>
          <input ref={input} type="file" multiple hidden accept="image/*,video/mp4,video/webm,application/pdf" onChange={(event) => upload(event.target.files)} />
          <Button size="sm" variant="outline" isPending={busy} onPress={() => input.current?.click()}>
            <Upload className="size-4" /> Add files
          </Button>
        </>
      )}
      {!editable && stage.attachments.length === 0 && <p className="text-xs text-ink-muted">No files.</p>}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
