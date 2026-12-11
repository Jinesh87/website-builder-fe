import { useRef } from "react";
import { Paperclip, X } from "lucide-react";
import { FILE_ACCEPT, formatSize, MAX_FILE_MB, MAX_FILES } from "./support-labels.ts";

type Props = { files: File[]; onChange: (files: File[]) => void; onError: (message: string | null) => void; isDisabled?: boolean };

/** Picks up to 5 files of the allowed types, 15 MB each, and lists them with a remove button. */
export default function AttachmentPicker({ files, onChange, onError, isDisabled }: Props) {
  const input = useRef<HTMLInputElement>(null);

  function add(list: FileList | null) {
    if (!list) return;
    const picked = [...files];
    for (const file of list) {
      if (file.size > MAX_FILE_MB * 1024 * 1024) {
        onError(`"${file.name}" is larger than ${MAX_FILE_MB} MB.`);
        continue;
      }
      if (picked.length >= MAX_FILES) {
        onError(`Attach at most ${MAX_FILES} files at a time.`);
        break;
      }
      picked.push(file);
    }
    onChange(picked);
    if (input.current) input.current.value = "";
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <input ref={input} type="file" multiple accept={FILE_ACCEPT} className="hidden" onChange={(event) => add(event.target.files)} />
      <button
        type="button"
        disabled={isDisabled || files.length >= MAX_FILES}
        onClick={() => {
          onError(null);
          input.current?.click();
        }}
        className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-ink-muted hover:bg-canvas hover:text-ink disabled:opacity-50"
      >
        <Paperclip className="size-4" aria-hidden />
        Attach files
      </button>
      {files.map((file, index) => (
        <span key={`${file.name}-${index}`} className="flex items-center gap-1.5 rounded-full bg-canvas py-1 pr-1 pl-3 text-xs text-ink-body">
          {file.name} · {formatSize(file.size)}
          <button
            type="button"
            aria-label={`Remove ${file.name}`}
            onClick={() => onChange(files.filter((_, i) => i !== index))}
            className="grid size-5 place-items-center rounded-full hover:bg-line"
          >
            <X className="size-3" aria-hidden />
          </button>
        </span>
      ))}
    </div>
  );
}
