import type { FloatingContact } from "../../../site-kit/types.ts";
import { CheckboxField, FormGroup, SelectField, TextAreaField, TextField } from "./fields.tsx";

const SIDES: { value: "right" | "left"; label: string }[] = [
  { value: "right", label: "Right side" },
  { value: "left", label: "Left side" },
];

/** Footer setting: Call / WhatsApp buttons pinned to the side of every page. */
export function FloatingContactFields({ value, onChange }: { value: FloatingContact | undefined; onChange: (next: FloatingContact) => void }) {
  const data = value ?? {};
  const set = (patch: Partial<FloatingContact>) => onChange({ ...data, ...patch });
  const missing = data.enabled && !data.phone?.trim() && !data.whatsapp?.trim();
  return (
    <FormGroup title="Floating contact buttons" description="Call and WhatsApp buttons on the side of every page, so visitors can reach you from anywhere.">
      <CheckboxField label="Show contact buttons on every page" checked={Boolean(data.enabled)} onChange={(enabled) => set({ enabled })} />
      {data.enabled && (
        <>
          <TextField label="Phone number (Call button)" type="tel" value={data.phone ?? ""} onChange={(phone) => set({ phone: phone || undefined })} maxLength={32} placeholder="+91 98765 43210" />
          <TextField
            label="WhatsApp number"
            type="tel"
            value={data.whatsapp ?? ""}
            onChange={(whatsapp) => set({ whatsapp: whatsapp || undefined })}
            maxLength={32}
            placeholder="98765 43210"
            hint="Leave empty to show only the Call button."
          />
          <TextAreaField label="WhatsApp first message" value={data.message ?? ""} onChange={(message) => set({ message: message || undefined })} maxLength={200} rows={2} hint="Optional. Typed in for the visitor, e.g. Hello, I have a question." />
          <SelectField label="Show on" value={data.side ?? "right"} options={SIDES} onChange={(side) => set({ side })} />
          {missing && <p className="text-ed-xs font-medium text-amber-600">Add a phone or WhatsApp number to show the buttons.</p>}
        </>
      )}
    </FormGroup>
  );
}
