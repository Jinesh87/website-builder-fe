import { useState } from "react";
import { Button } from "@heroui/react";
import { ImagePlus, X } from "lucide-react";
import type { CampaignContent } from "../../api/newsletter.ts";
import type { WebsiteDetail } from "../../api/websites.ts";
import MediaPickerDialog from "../media/MediaPickerDialog.tsx";
import TextAreaInput from "../ui/TextAreaInput.tsx";
import TextInput from "../ui/TextInput.tsx";

/** Heading, message, picture and button: what every built-in design is made from. */
export default function StandardContentFields({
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
  const [picking, setPicking] = useState(false);
  return (
    <>
      <TextInput
        label="Heading (optional)"
        name="heading"
        value={draft.heading ?? ""}
        onChange={(heading) => onChange({ heading })}
        placeholder="A big title at the top of the email"
        error={errors.heading}
        isDisabled={readOnly}
      />
      <TextAreaInput
        label="Message"
        name="body"
        value={draft.body}
        onChange={(body) => onChange({ body })}
        rows={10}
        placeholder="Write your news here. Leave an empty line between paragraphs."
        error={errors.body}
        isRequired
        isDisabled={readOnly}
      />

      <div>
        <p className="text-sm font-medium text-ink">Picture (optional)</p>
        {draft.imageUrl ? (
          <div className="mt-2 flex items-start gap-3">
            <img src={draft.imageUrl} alt="" className="h-24 w-40 rounded-md border border-line object-cover" />
            {!readOnly && (
              <div className="flex flex-col gap-1">
                <Button size="sm" variant="outline" onPress={() => setPicking(true)}>
                  Change
                </Button>
                <Button size="sm" variant="ghost" onPress={() => onChange({ imageUrl: null })}>
                  <X className="size-4" aria-hidden />
                  Remove
                </Button>
              </div>
            )}
          </div>
        ) : (
          <Button size="sm" variant="outline" className="mt-2" onPress={() => setPicking(true)} isDisabled={readOnly}>
            <ImagePlus className="size-4" aria-hidden />
            Choose a picture
          </Button>
        )}
        {errors.imageUrl && <p className="mt-1 text-xs text-ed-danger">{errors.imageUrl}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextInput
          label="Button text (optional)"
          name="buttonLabel"
          value={draft.buttonLabel ?? ""}
          onChange={(buttonLabel) => onChange({ buttonLabel })}
          placeholder="e.g. Shop now"
          error={errors.buttonLabel}
          isDisabled={readOnly}
        />
        <TextInput
          label="Button link"
          name="buttonUrl"
          value={draft.buttonUrl ?? ""}
          onChange={(buttonUrl) => onChange({ buttonUrl })}
          placeholder="https://"
          error={errors.buttonUrl}
          isDisabled={readOnly}
        />
      </div>

      {picking && (
        <MediaPickerDialog
          clientId={website.clientId}
          websiteId={website.id}
          kind="IMAGE"
          onPick={(file) => {
            onChange({ imageUrl: file.url });
            setPicking(false);
          }}
          onClose={() => setPicking(false)}
        />
      )}
    </>
  );
}
