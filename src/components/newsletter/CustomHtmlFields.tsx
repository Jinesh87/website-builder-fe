import { useRef, useState } from "react";
import { Button } from "@heroui/react";
import { FileUp, ImagePlus } from "lucide-react";
import type { CampaignContent } from "../../api/newsletter.ts";
import type { WebsiteDetail } from "../../api/websites.ts";
import MediaPickerDialog from "../media/MediaPickerDialog.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import TextAreaInput from "../ui/TextAreaInput.tsx";

/** Same limit as the server's. */
const MAX_BYTES = 200_000;

type Notice = { status: "success" | "danger"; message: string } | null;

/** The "Custom HTML" design: an HTML box, an .html upload, and a way to get a picture's link to use in it. */
export default function CustomHtmlFields({
  website,
  draft,
  errors,
  readOnly,
  onChange,
}: {
  website: WebsiteDetail;
  draft: CampaignContent;
  errors: Record<string, string>;
  readOnly: boolean;
  onChange: (change: Partial<CampaignContent>) => void;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [picking, setPicking] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const html = draft.customHtml ?? "";
  const size = new Blob([html]).size;

  async function upload(file: File | undefined) {
    if (!file) return;
    if (file.size > MAX_BYTES) {
      setNotice({ status: "danger", message: `That file is ${Math.ceil(file.size / 1000)} KB. Email HTML must be under 200 KB.` });
      return;
    }
    onChange({ customHtml: await file.text() });
    setNotice({ status: "success", message: `Loaded ${file.name}.` });
  }

  async function copyPictureLink(url: string) {
    setPicking(false);
    try {
      await navigator.clipboard.writeText(url);
      setNotice({ status: "success", message: "Picture link copied. Paste it into an <img src=\"…\"> in your HTML." });
    } catch {
      setNotice({ status: "success", message: `Picture link: ${url}` });
    }
  }

  return (
    <div className="space-y-3">
      <TextAreaInput
        label="Email HTML"
        name="customHtml"
        value={html}
        onChange={(customHtml) => onChange({ customHtml })}
        rows={20}
        monospace
        placeholder="<html>…</html>"
        description="Put {{unsubscribe_url}} where you want the unsubscribe link. If you leave it out, we add a small unsubscribe line at the bottom. Scripts and forms are removed."
        error={errors.customHtml}
        isRequired
        isDisabled={readOnly}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="outline" onPress={() => fileInput.current?.click()} isDisabled={readOnly}>
          <FileUp className="size-4" aria-hidden />
          Upload .html file
        </Button>
        <Button size="sm" variant="outline" onPress={() => setPicking(true)} isDisabled={readOnly}>
          <ImagePlus className="size-4" aria-hidden />
          Copy a picture link
        </Button>
        <span className={`ml-auto text-xs ${size > MAX_BYTES ? "text-ed-danger" : "text-ink-muted"}`}>
          {Math.ceil(size / 1000)} KB of 200 KB
        </span>
        <input
          ref={fileInput}
          type="file"
          accept=".html,.htm,text/html"
          className="hidden"
          onChange={(event) => {
            void upload(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
      </div>
      {notice && <FormAlert status={notice.status}>{notice.message}</FormAlert>}

      {picking && (
        <MediaPickerDialog
          clientId={website.clientId}
          websiteId={website.id}
          kind="IMAGE"
          onPick={(file) => void copyPictureLink(file.url)}
          onClose={() => setPicking(false)}
        />
      )}
    </div>
  );
}
