import type { BookingData, BookingVariant } from "../../../site-kit/booking-types.ts";
import { FormGroup, SelectField, TextAreaField, TextField } from "./fields.tsx";

const DESIGNS: { value: BookingVariant; label: string }[] = [
  { value: "split", label: "Side by side: calendar and times" },
  { value: "stacked", label: "Stacked: calendar above the times" },
];

/** Builder settings of the Booking calendar section. The open times come from Appointments → Time slots. */
export default function BookingForm({ data, onChange }: { data: BookingData; onChange: (data: BookingData) => void }) {
  const set = (patch: Partial<BookingData>) => onChange({ ...data, ...patch });
  return (
    <FormGroup
      title="Booking calendar"
      description="Every visitor sees your open times. They sign in or create an account only when they book, then come back here to confirm. Add times in Appointments → Time slots."
    >
      <SelectField label="Design" value={data.variant ?? "split"} options={DESIGNS} onChange={(variant) => set({ variant })} />
      <TextField label="Heading" value={data.heading ?? ""} onChange={(heading) => set({ heading })} maxLength={160} />
      <TextAreaField label="Text" value={data.text ?? ""} onChange={(text) => set({ text })} rows={2} maxLength={300} />
      <TextField label="“My appointments” link (empty hides it)" value={data.myLinkLabel ?? ""} onChange={(myLinkLabel) => set({ myLinkLabel })} maxLength={40} />
    </FormGroup>
  );
}
