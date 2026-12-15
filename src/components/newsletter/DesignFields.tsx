import type { CampaignContent, NewsletterDesign } from "../../api/newsletter.ts";
import SelectInput from "../ui/SelectInput.tsx";
import TextInput from "../ui/TextInput.tsx";
import { DESIGNS } from "./newsletter-designs.ts";

const OPTIONS = DESIGNS.map((design) => ({
  value: design.id,
  label: design.label,
}));

/** The design picker, plus the extra box the chosen design needs (coupon code, or date and place). */
export default function DesignFields({
  draft,
  errors,
  readOnly,
  onChange,
}: {
  draft: CampaignContent;
  errors: Record<string, string>;
  readOnly: boolean;
  onChange: (change: Partial<CampaignContent>) => void;
}) {
  const info = DESIGNS.find((design) => design.id === draft.design) ?? DESIGNS[0];
  return (
    <div className="space-y-4">
      <div>
        <SelectInput<NewsletterDesign>
          label="Design"
          value={draft.design}
          options={OPTIONS}
          onChange={(design) => onChange({ design })}
          isDisabled={readOnly}
        />
        <p className="mt-1 text-xs text-ink-muted">{info.description} Your text is kept when you switch.</p>
      </div>
      {draft.design === "promotion" && (
        <TextInput
          label="Coupon code (optional)"
          name="couponCode"
          value={draft.couponCode ?? ""}
          onChange={(couponCode) => onChange({ couponCode: couponCode.toUpperCase().slice(0, 40) })}
          placeholder="e.g. SAVE20"
          description="Shown in a dashed box. Create the coupon itself in your shop's Coupons tab."
          error={errors.couponCode}
          isDisabled={readOnly}
        />
      )}
      {draft.design === "event" && (
        <TextInput
          label="Date, time and place (optional)"
          name="eventDetails"
          value={draft.eventDetails ?? ""}
          onChange={(eventDetails) => onChange({ eventDetails: eventDetails.slice(0, 160) })}
          placeholder="e.g. Sat, 21 Dec · 6 pm · Kochi"
          error={errors.eventDetails}
          isDisabled={readOnly}
        />
      )}
    </div>
  );
}
